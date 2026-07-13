import { db } from "../config/db.js";
import { recordEvent } from "../services/hederaService.js";
import { getIO } from "../sockets/index.js";

export async function listBooks(req, res) {
  await db.read();
  res.json(db.data.books);
}

export async function addStock(req, res) {
  const { id } = req.params;
  const qty = Number(req.body.qty);
  if (!qty || qty <= 0) return res.status(400).json({ error: "qty must be a positive number" });

  await db.read();
  const book = db.data.books.find((b) => b.id === id);
  if (!book) return res.status(404).json({ error: "Book not found" });

  book.stock += qty;
  await db.write();

  const entry = await recordEvent({ type: "stock", title: book.title, qty, meta: { bookId: book.id } });

  const io = getIO();
  io?.emit("ledger:new", entry);
  io?.emit("books:updated", book);

  res.status(201).json({ book, ledgerEntry: entry });
}

export async function lowStock(req, res) {
  await db.read();
  res.json(db.data.books.filter((b) => b.stock <= b.threshold));
}
