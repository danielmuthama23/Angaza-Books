import { ShoppingCart, Minus, Plus, X, Check, Award } from "lucide-react";
import { PARCH_2, money } from "../../styles/tokens.js";

const qtyBtn = { width: 22, height: 22, borderRadius: 6, border: `1px solid ${PARCH_2}`, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#4a4025" };

export default function CartPanel({ cart, total, changeQty, removeFromCart, onCheckout, justPaid, topSellers, onSeller }) {
  return (
    <div style={{ width: 300, flexShrink: 0, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 14, padding: 18 }}>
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
          <span>Subtotal</span><span>{money(total)}</span>
        </div>
        <button onClick={onCheckout} disabled={cart.length === 0} style={{
          width: "100%", background: cart.length === 0 ? "#d8cfae" : "#241E11", color: "#F1E8D6", border: "none",
          borderRadius: 9, padding: "12px", fontWeight: 700, fontSize: 13.5, cursor: cart.length === 0 ? "not-allowed" : "pointer",
        }}>Proceed to checkout</button>
        {justPaid && (
          <div style={{ marginTop: 12, background: "#eaf3ea", border: "1px solid #bcd8bc", borderRadius: 8, padding: "9px 10px", fontSize: 12, color: "#33603a", display: "flex", gap: 6, alignItems: "center" }}>
            <Check size={14} /> Order placed and sent to the shopkeeper for confirmation.
          </div>
        )}
      </div>
      {topSellers && (
        <div style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 14, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
            <Award size={14} color="#a5760f" /> Top sellers on Angaza
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {topSellers.map((s) => (
              <button key={s.id} onClick={() => onSeller(s)} style={{ all: "unset", cursor: "pointer", fontSize: 12, display: "flex", justifyContent: "space-between" }}>
                <span>{s.name}</span><span style={{ color: "#8a7c52" }}>★ {s.rating}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
