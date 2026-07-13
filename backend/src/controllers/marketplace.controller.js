import { db } from "../config/db.js";

export async function searchListings(req, res) {
  await db.read();
  const {
    keyword = "", author = "", isbn = "", publisher = "Any", binding = "Any",
    minPrice, maxPrice, minYear, firstOnly, signedOnly, sort = "Best match",
  } = req.query;

  let rows = db.data.listings.map((l) => ({ listing: l, book: db.data.books.find((b) => b.id === l.bookId) })).filter((r) => r.book);

  if (keyword) {
    const kw = keyword.toLowerCase();
    rows = rows.filter(({ book }) => `${book.title} ${book.author} ${book.desc}`.toLowerCase().includes(kw));
  }
  if (author) rows = rows.filter(({ book }) => book.author.toLowerCase().includes(author.toLowerCase()));
  if (isbn) rows = rows.filter(({ book }) => book.isbn.includes(isbn));
  if (publisher !== "Any") rows = rows.filter(({ book }) => book.publisher === publisher);
  if (binding !== "Any") rows = rows.filter(({ listing }) => listing.binding === binding);
  if (minPrice) rows = rows.filter(({ listing }) => listing.price >= Number(minPrice));
  if (maxPrice) rows = rows.filter(({ listing }) => listing.price <= Number(maxPrice));
  if (minYear) rows = rows.filter(({ book }) => book.year >= Number(minYear));
  if (String(firstOnly) === "true") rows = rows.filter(({ listing }) => listing.firstEdition);
  if (String(signedOnly) === "true") rows = rows.filter(({ listing }) => listing.signed);

  if (sort === "Price: low to high") rows.sort((a, b) => a.listing.price - b.listing.price);
  else if (sort === "Price: high to low") rows.sort((a, b) => b.listing.price - a.listing.price);
  else if (sort === "Newest listed") rows.sort((a, b) => a.listing.listedDaysAgo - b.listing.listedDaysAgo);
  else if (sort === "Highest rated seller") {
    rows.sort((a, b) => {
      const sa = db.data.sellers.find((s) => s.id === a.listing.sellerId).rating;
      const sb = db.data.sellers.find((s) => s.id === b.listing.sellerId).rating;
      return sb - sa;
    });
  }

  res.json(
    rows.map(({ listing, book }) => ({
      ...listing,
      book,
      seller: db.data.sellers.find((s) => s.id === listing.sellerId),
    }))
  );
}

export async function listingsForBook(req, res) {
  await db.read();
  const { bookId } = req.params;
  const rows = db.data.listings
    .filter((l) => l.bookId === bookId)
    .map((l) => ({ ...l, seller: db.data.sellers.find((s) => s.id === l.sellerId) }))
    .sort((a, b) => a.price - b.price);
  res.json(rows);
}

export async function listSellers(req, res) {
  await db.read();
  res.json([...db.data.sellers].sort((a, b) => b.sales - a.sales));
}

export async function sellerStorefront(req, res) {
  await db.read();
  const seller = db.data.sellers.find((s) => s.id === req.params.id);
  if (!seller) return res.status(404).json({ error: "Seller not found" });
  const listings = db.data.listings
    .filter((l) => l.sellerId === seller.id)
    .map((l) => ({ ...l, book: db.data.books.find((b) => b.id === l.bookId) }));
  res.json({ seller, listings });
}

export async function topBooks(req, res) {
  await db.read();
  res.json([...db.data.books].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, Number(req.query.limit) || 5));
}
