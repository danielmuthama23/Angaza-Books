import { useEffect, useState } from "react";
import { Search, Plus, X, Lock, Check } from "lucide-react";
import { getBooks, addStock as addStockApi } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { Card, SectionTitle, Mono } from "../components/common/Primitives.jsx";
import { CAT_COLOR, HAIR, BRASS, TEAL, CRIMSON, MUTED, PANEL, money } from "../styles/tokens.js";

export default function InventoryPage() {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    getBooks().then(setBooks);
    const socket = getSocket();
    const onBooks = (book) => setBooks((bs) => bs.map((b) => (b.id === book.id ? book : b)));
    socket.on("books:updated", onBooks);
    return () => socket.off("books:updated", onBooks);
  }, []);

  const filtered = books.filter((b) => (b.title + b.author).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <SectionTitle eyebrow="Stock" title="Inventory"
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ position: "relative" }}>
              <Search size={14} color={MUTED} style={{ position: "absolute", left: 10, top: 10 }} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles or authors"
                style={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, padding: "8px 12px 8px 30px", color: "#E9E5D8", fontSize: 12.5, width: 220 }} />
            </div>
            <button onClick={() => setShowAdd(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: BRASS, border: "none", color: "#1A1400", fontWeight: 700, fontSize: 12.5, borderRadius: 8, padding: "9px 14px", cursor: "pointer" }}>
              <Plus size={14} /> Add stock
            </button>
          </div>
        } />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 14 }}>
        {filtered.map((b) => (
          <Card key={b.id} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 34, height: 48, borderRadius: 3, background: b.spine, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.25 }}>{b.title}</div>
                <div style={{ fontSize: 11.5, color: MUTED }}>{b.author}</div>
                <span style={{ display: "inline-block", marginTop: 5, fontSize: 10, padding: "2px 7px", borderRadius: 20, background: `${CAT_COLOR[b.category]}18`, color: CAT_COLOR[b.category] }}>{b.category}</span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: `1px solid ${HAIR}` }}>
              <Mono color="#E9E5D8">{money(b.price)}</Mono>
              {b.stock === 0 ? <span style={{ fontSize: 11, color: CRIMSON, fontWeight: 700 }}>Out of stock</span>
                : b.stock <= b.threshold ? <span style={{ fontSize: 11, color: BRASS, fontWeight: 700 }}>{b.stock} left · low</span>
                : <span style={{ fontSize: 11, color: TEAL, fontWeight: 700 }}>{b.stock} in stock</span>}
            </div>
          </Card>
        ))}
      </div>
      {showAdd && <AddStockModal books={books} onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function AddStockModal({ books, onClose }) {
  const [bookId, setBookId] = useState(books[0]?.id);
  const [qty, setQty] = useState(5);
  const [done, setDone] = useState(false);
  const [hash, setHash] = useState("");

  const submit = async () => {
    const { ledgerEntry } = await addStockApi(bookId, Number(qty));
    setHash(ledgerEntry.shortHash);
    setDone(true);
    setTimeout(onClose, 1300);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000aa", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <div style={{ background: PANEL, border: `1px solid ${HAIR}`, borderRadius: 14, padding: 24, width: 380 }}>
        {!done ? (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 18 }}>Add stock</div>
              <button onClick={onClose} style={{ background: "transparent", border: "none", color: MUTED, cursor: "pointer" }}><X size={18} /></button>
            </div>
            <label style={{ fontSize: 11.5, color: MUTED, display: "block", marginBottom: 6 }}>Title</label>
            <select value={bookId} onChange={(e) => setBookId(e.target.value)} style={{ width: "100%", background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, padding: "9px 10px", color: "#E9E5D8", marginBottom: 14, fontSize: 13 }}>
              {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
            </select>
            <label style={{ fontSize: 11.5, color: MUTED, display: "block", marginBottom: 6 }}>Quantity to add</label>
            <input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} style={{ width: "100%", background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, padding: "9px 10px", color: "#E9E5D8", marginBottom: 18, fontSize: 13 }} />
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 16, display: "flex", gap: 7, alignItems: "flex-start" }}>
              <Lock size={13} style={{ marginTop: 1, flexShrink: 0 }} /> This entry will be written to Hedera as an immutable stock transaction.
            </div>
            <button onClick={submit} style={{ width: "100%", background: BRASS, border: "none", color: "#1A1400", fontWeight: 700, fontSize: 13.5, borderRadius: 8, padding: "11px", cursor: "pointer" }}>
              Commit to ledger
            </button>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ width: 44, height: 44, borderRadius: 44, background: `${TEAL}18`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <Check size={22} color={TEAL} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Stock recorded to ledger</div>
            <Mono>{hash}</Mono>
          </div>
        )}
      </div>
    </div>
  );
}
