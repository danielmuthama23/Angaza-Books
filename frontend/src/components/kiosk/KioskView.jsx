import { useEffect, useState } from "react";
import { ShoppingCart, Minus, Plus, X, Check, Lightbulb } from "lucide-react";
import { getBooks, checkout as checkoutApi } from "../../api/client.js";
import { getSocket } from "../../api/socket.js";
import { useCart } from "../../context/useCart.js";
import AIAssistant from "../ai/AIAssistant.jsx";
import { CATS, PARCH, PARCH_2, PARCH_INK, money } from "../../styles/tokens.js";

const qtyBtn = { width: 22, height: 22, borderRadius: 6, border: `1px solid ${PARCH_2}`, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#4a4025" };

export default function KioskPage({ onExit }) {
  const [books, setBooks] = useState([]);
  const [cat, setCat] = useState("All");
  const [justPaid, setJustPaid] = useState(false);
  const { cart, addToCart, changeQty, removeFromCart, clearCart, total } = useCart();

  useEffect(() => {
    getBooks().then(setBooks);
    const socket = getSocket();
    const onBooksBulk = (updated) => setBooks((bs) => bs.map((b) => updated.find((u) => u.id === b.id) || b));
    socket.on("books:bulk-updated", onBooksBulk);
    return () => socket.off("books:bulk-updated", onBooksBulk);
  }, []);

  const visibleBooks = books.filter((b) => cat === "All" || b.category === cat);

  const handleCheckout = async () => {
    await checkoutApi({
      items: cart.map((i) => ({ bookId: i.id, qty: i.qty })),
      shipping: { method: "pickup", address: null },
      buyerName: "Kiosk customer",
    });
    clearCart();
    setJustPaid(true);
    setTimeout(() => setJustPaid(false), 2200);
  };

  return (
    <div style={{ minHeight: "100vh", background: PARCH, color: PARCH_INK, fontFamily: "Inter, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 26px", borderBottom: `1px solid ${PARCH_2}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Lightbulb size={20} />
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 19 }}>Angaza Books — in-store kiosk</div>
        </div>
        <button onClick={onExit} style={{ fontSize: 12, color: "#6b5f3f", background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>Exit kiosk</button>
      </div>

      <div style={{ display: "flex", gap: 8, padding: "16px 26px 0", flexWrap: "wrap" }}>
        {["All", ...CATS].map((c) => (
          <button key={c} onClick={() => setCat(c)} style={{
            padding: "8px 15px", borderRadius: 22, border: `1px solid ${cat === c ? "#241E11" : PARCH_2}`,
            background: cat === c ? "#241E11" : "transparent", color: cat === c ? PARCH : "#4a4025", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
          }}>{c}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 20, padding: 26 }}>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
          {visibleBooks.map((b) => (
            <button key={b.id} onClick={() => addToCart(b)} disabled={b.stock === 0} style={{
              textAlign: "left", background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 12, padding: 14,
              cursor: b.stock === 0 ? "not-allowed" : "pointer", opacity: b.stock === 0 ? 0.5 : 1, display: "flex", flexDirection: "column", gap: 8,
            }}>
              <div style={{ width: "100%", height: 74, borderRadius: 6, background: b.spine, boxShadow: "3px 3px 0 rgba(0,0,0,.12)" }} />
              <div style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: 14.5, lineHeight: 1.25 }}>{b.title}</div>
              <div style={{ fontSize: 11.5, color: "#7a6d47" }}>{b.author}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", fontWeight: 600, fontSize: 13 }}>{money(b.price)}</span>
                <span style={{ fontSize: 10.5, color: b.stock === 0 ? "#b8433a" : b.stock <= b.threshold ? "#a5760f" : "#5c8a5c" }}>{b.stock === 0 ? "Sold out" : `${b.stock} left`}</span>
              </div>
            </button>
          ))}
        </div>

        <div style={{ width: 300, flexShrink: 0, background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 14, padding: 18, height: "fit-content", position: "sticky", top: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 16, marginBottom: 14 }}>
            <ShoppingCart size={17} /> Your basket
          </div>
          {cart.length === 0 && <div style={{ fontSize: 12.5, color: "#8a7c52" }}>Tap a title to add it here.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
            {cart.map((i) => (
              <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{i.title}</div>
                  <div style={{ fontSize: 11, color: "#8a7c52" }}>{money(i.price)} each</div>
                </div>
                <button onClick={() => changeQty(i.id, -1)} style={qtyBtn}><Minus size={12} /></button>
                <span style={{ fontSize: 12.5, width: 16, textAlign: "center" }}>{i.qty}</span>
                <button onClick={() => changeQty(i.id, 1)} style={qtyBtn}><Plus size={12} /></button>
                <button onClick={() => removeFromCart(i.id)} style={{ ...qtyBtn, color: "#b8433a" }}><X size={12} /></button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 700, paddingTop: 10, borderTop: `1px solid ${PARCH_2}`, marginBottom: 14 }}>
            <span>Total</span><span>{money(total)}</span>
          </div>
          <button onClick={handleCheckout} disabled={cart.length === 0} style={{
            width: "100%", background: cart.length === 0 ? "#d8cfae" : "#241E11", color: PARCH, border: "none",
            borderRadius: 9, padding: "12px", fontWeight: 700, fontSize: 13.5, cursor: cart.length === 0 ? "not-allowed" : "pointer",
          }}>Confirm purchase</button>
          <div style={{ fontSize: 10.5, color: "#8a7c52", marginTop: 8, textAlign: "center" }}>Recorded to the shop's ledger instantly.</div>
          {justPaid && (
            <div style={{ marginTop: 12, background: "#eaf3ea", border: "1px solid #bcd8bc", borderRadius: 8, padding: "9px 10px", fontSize: 12, color: "#33603a", display: "flex", gap: 6, alignItems: "center" }}>
              <Check size={14} /> Purchase confirmed at the till.
            </div>
          )}
        </div>
      </div>
      <AIAssistant theme="light" />
    </div>
  );
}
