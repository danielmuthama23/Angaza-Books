import { nanoid } from "nanoid";
import { db } from "../config/db.js";
import { recordEvent, confirmEntry } from "../services/hederaService.js";
import { getIO } from "../sockets/index.js";

export const ORDER_STAGES = ["Placed", "Ledger confirmed", "Preparing", "Shipped", "Delivered"];
const STAGE_INTERVAL_MS = 8000;

/** Advances an order one stage at a time in the background, broadcasting each hop over websocket. */
function scheduleFulfillment(orderId) {
  const timer = setInterval(async () => {
    await db.read();
    const order = db.data.orders.find((o) => o.id === orderId);
    if (!order) return clearInterval(timer);
    const idx = ORDER_STAGES.indexOf(order.status);
    if (idx === -1 || idx >= ORDER_STAGES.length - 1) return clearInterval(timer);
    order.status = ORDER_STAGES[idx + 1];
    await db.write();
    getIO()?.emit("orders:updated", order);
    if (order.status === "Delivered") clearInterval(timer);
  }, STAGE_INTERVAL_MS);
}

export async function checkout(req, res) {
  const { items, shipping, buyerName } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "items array is required" });

  await db.read();
  const resolvedItems = [];
  for (const it of items) {
    const book = db.data.books.find((b) => b.id === it.bookId);
    if (!book) return res.status(404).json({ error: `Unknown book ${it.bookId}` });
    if (book.stock < it.qty) return res.status(409).json({ error: `Not enough stock for ${book.title}` });
    resolvedItems.push({ book, qty: it.qty });
  }

  const ledgerEntries = [];
  for (const { book, qty } of resolvedItems) {
    book.stock -= qty;
    book.sold = (book.sold || 0) + qty;
    const amount = +(book.price * qty).toFixed(2);
    const entry = await recordEvent({ type: "sale", title: book.title, qty, buyer: buyerName || req.user?.name || "Storefront customer", amount, meta: { bookId: book.id, userId: req.user?.sub } });
    ledgerEntries.push(entry);
  }

  const shipCost = shipping?.method === "express" ? 6.5 : shipping?.method === "pickup" ? 0 : 2.5;
  const subtotal = resolvedItems.reduce((a, { book, qty }) => a + book.price * qty, 0);

  const order = {
    id: "AZ-" + nanoid(6).toUpperCase(),
    userId: req.user?.sub || "guest",
    items: resolvedItems.map(({ book, qty }) => ({ bookId: book.id, title: book.title, qty, price: book.price })),
    subtotal: +subtotal.toFixed(2),
    shipMethod: shipping?.method || "standard",
    shipCost,
    shipDays: shipping?.method === "express" ? "1-2 days" : shipping?.method === "pickup" ? "Ready now" : "3-5 days",
    total: +(subtotal + shipCost).toFixed(2),
    address: shipping?.address || null,
    status: "Placed",
    ledgerEntryIds: ledgerEntries.map((e) => e.id),
    createdAt: new Date().toISOString(),
  };
  db.data.orders.unshift(order);
  await db.write();

  // Simulate the ledger confirming shortly after (mirrors real Hedera consensus latency)
  setTimeout(async () => {
    for (const e of ledgerEntries) await confirmEntry(e.id);
    getIO()?.emit("ledger:confirmed", { orderId: order.id, entryIds: ledgerEntries.map((e) => e.id) });
  }, 1800);

  scheduleFulfillment(order.id);
  getIO()?.emit("orders:new", order);
  getIO()?.emit("books:bulk-updated", resolvedItems.map(({ book }) => book));

  res.status(201).json({ order, ledgerEntries });
}

export async function myOrders(req, res) {
  await db.read();
  res.json(db.data.orders.filter((o) => o.userId === req.user.sub));
}

export async function allOrders(req, res) {
  await db.read();
  res.json(db.data.orders);
}

export async function confirmOrder(req, res) {
  await db.read();
  const order = db.data.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  for (const id of order.ledgerEntryIds) await confirmEntry(id);
  await db.write();
  getIO()?.emit("orders:confirmed", order);
  res.json(order);
}
