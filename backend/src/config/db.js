import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, "..", "..", "data", "db.json");

const PUBLISHERS = ["Baobab & Quill Press", "Harbor Line Editions", "Meridian House", "Tuli Books Co-op"];
const CONDITIONS = ["New", "Like New", "Very Good", "Good", "Acceptable"];
const BINDINGS = ["Hardcover", "Paperback", "Trade Paperback"];

function seeded(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

const SEED_BOOKS = [
  { id: "b1", title: "The Quiet Ledger", author: "M. Okafor", category: "Fiction", price: 18.5, stock: 4, threshold: 5, spine: "#8B3A3A", sold: 61, isbn: "978-1-2001", year: 2018, publisher: PUBLISHERS[0], desc: "A slow-burning novel about a small-town accountant who discovers her ledgers hold more than numbers." },
  { id: "b2", title: "Salt & Stanzas", author: "R. Iyer", category: "Poetry", price: 12.0, stock: 14, threshold: 5, spine: "#3A6B8B", sold: 24, isbn: "978-1-2002", year: 2021, publisher: PUBLISHERS[1], desc: "A coastal poetry collection tracing tide, memory, and migration across three generations." },
  { id: "b3", title: "Orbital Dust", author: "K. Vance", category: "Sci-Fi", price: 22.0, stock: 2, threshold: 4, spine: "#4B3A8B", sold: 88, isbn: "978-1-2003", year: 2015, publisher: PUBLISHERS[2], desc: "A hard-sci-fi debut following a salvage crew unraveling a derelict station's final transmission." },
  { id: "b4", title: "The Long Coast Road", author: "T. Mensah", category: "History", price: 26.0, stock: 9, threshold: 4, spine: "#8B6A3A", sold: 37, isbn: "978-1-2004", year: 2012, publisher: PUBLISHERS[0], desc: "A narrative history of trade routes along the East African coast, drawn from port archives." },
  { id: "b5", title: "Pockets Full of Stars", author: "A. Petrov", category: "Children", price: 9.5, stock: 21, threshold: 6, spine: "#3A8B5C", sold: 52, isbn: "978-1-2005", year: 2020, publisher: PUBLISHERS[3], desc: "An illustrated bedtime story about a child who collects stars in her coat pockets." },
  { id: "b6", title: "Nine Rivers", author: "M. Okafor", category: "Fiction", price: 17.0, stock: 7, threshold: 5, spine: "#8B3A6E", sold: 19, isbn: "978-1-2006", year: 2022, publisher: PUBLISHERS[0], desc: "Nine interlinked short stories, each set on a different river, each carrying the same family name." },
  { id: "b7", title: "Static and Season", author: "R. Iyer", category: "Poetry", price: 14.25, stock: 0, threshold: 5, spine: "#3A8B84", sold: 8, isbn: "978-1-2007", year: 2023, publisher: PUBLISHERS[1], desc: "A slim, restless second collection written across one year of radio static and shifting seasons." },
  { id: "b8", title: "The Archivist's Hands", author: "S. Lund", category: "Sci-Fi", price: 24.0, stock: 6, threshold: 4, spine: "#5C3A8B", sold: 45, isbn: "978-1-2008", year: 2009, publisher: PUBLISHERS[2], desc: "A far-future archivist races to preserve a dying colony's memories before the last server fails." },
];

const SELLERS = [
  { id: "s1", name: "Angaza Main Store", location: "Nairobi, KE", rating: 4.9, sales: 3120, badge: "Shop-owned", since: 2019 },
  { id: "s2", name: "Coastline Rare Books", location: "Mombasa, KE", rating: 4.8, sales: 1840, badge: "Top Rated", since: 2016 },
  { id: "s3", name: "Highland Reads", location: "Nakuru, KE", rating: 4.6, sales: 960, badge: "Rare Finds", since: 2021 },
  { id: "s4", name: "Second Chapter Books", location: "Kisumu, KE", rating: 4.7, sales: 1420, badge: "Fast Shipper", since: 2018 },
  { id: "s5", name: "Paperback Junction", location: "Nairobi, KE", rating: 4.4, sales: 610, badge: "New Seller", since: 2024 },
];

function shippingFor(seller) {
  const local = seller.location.includes("Nairobi");
  return local
    ? { cost: 2.5, label: "Local delivery", days: "1-2 days" }
    : { cost: 5.5, label: "Countrywide courier", days: "3-5 days" };
}

function buildListings(books) {
  const out = [];
  books.forEach((book, bi) => {
    const nOffers = 2 + Math.floor(seeded(book.id + "n") * 2);
    for (let i = 0; i < nOffers; i++) {
      const seller = SELLERS[(bi + i) % SELLERS.length];
      const condIdx = Math.floor(seeded(book.id + seller.id + "c") * (i === 0 ? 2 : CONDITIONS.length));
      const priceMul = 0.85 + seeded(book.id + seller.id + "p") * 0.4;
      const isFirst = seeded(book.id + seller.id + "fe") > 0.72;
      const isSigned = seller.badge === "Rare Finds" && seeded(book.id + seller.id + "sg") > 0.5;
      const binding = BINDINGS[Math.floor(seeded(book.id + seller.id + "bd") * BINDINGS.length)];
      out.push({
        id: `${book.id}-${seller.id}`,
        bookId: book.id,
        sellerId: seller.id,
        condition: CONDITIONS[condIdx],
        price: +(book.price * priceMul * (isFirst ? 1.6 : 1) * (isSigned ? 1.4 : 1)).toFixed(2),
        binding,
        edition: isFirst ? "First Edition" : "Later printing",
        firstEdition: isFirst,
        signed: isSigned,
        shipping: shippingFor(seller),
        listedDaysAgo: Math.floor(seeded(book.id + seller.id + "d") * 40) + 1,
      });
    }
  });
  return out;
}

const defaultData = {
  users: [
    {
      id: "u_owner",
      name: "Shop Owner",
      email: "owner@angaza.shop",
      passwordHash: bcrypt.hashSync("password123", 8),
      role: "team",
      createdAt: new Date().toISOString(),
    },
  ],
  books: SEED_BOOKS,
  sellers: SELLERS,
  listings: buildListings(SEED_BOOKS),
  orders: [],
  alerts: [
    { id: "a1", sev: "warning", kind: "stock", title: "Low stock — Orbital Dust", body: "2 units remaining, below threshold of 4.", time: new Date().toISOString() },
    { id: "a2", sev: "warning", kind: "stock", title: "Out of stock — Static and Season", body: "0 units remaining.", time: new Date().toISOString() },
  ],
  ledger: [], // mirrors Hedera HCS messages: { id, type, title, qty, buyer, amount, status, hederaTxId, consensusTimestamp, hash, time }
  wishlists: {}, // userId -> [bookId]
  cameras: [
    { id: "CAM-01", label: "Front Entrance", restricted: false },
    { id: "CAM-02", label: "Sales Floor", restricted: false },
    { id: "CAM-03", label: "Reading Nook", restricted: false },
    { id: "CAM-04", label: "Storage Room", restricted: true },
  ],
};

const adapter = new JSONFile(dataFile);
export const db = new Low(adapter, defaultData);

export async function initDb() {
  await db.read();
  db.data ||= defaultData;
  await db.write();
  return db;
}
