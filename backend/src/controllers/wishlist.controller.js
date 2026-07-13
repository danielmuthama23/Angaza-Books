import { db } from "../config/db.js";

export async function getWishlist(req, res) {
  await db.read();
  const ids = db.data.wishlists[req.user.sub] || [];
  res.json(ids.map((id) => db.data.books.find((b) => b.id === id)).filter(Boolean));
}

export async function toggleWishlist(req, res) {
  const { bookId } = req.body;
  await db.read();
  const current = db.data.wishlists[req.user.sub] || [];
  db.data.wishlists[req.user.sub] = current.includes(bookId)
    ? current.filter((id) => id !== bookId)
    : [...current, bookId];
  await db.write();
  res.json(db.data.wishlists[req.user.sub]);
}
