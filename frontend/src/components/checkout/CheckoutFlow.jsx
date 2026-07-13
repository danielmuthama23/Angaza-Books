import { useState } from "react";
import { X, ArrowLeft, Truck, CreditCard } from "lucide-react";
import { checkout as checkoutApi } from "../../api/client.js";
import { PARCH_2, money } from "../../styles/tokens.js";

export default function CheckoutFlow({ cart, total, defaultName, onClose, onPlaced }) {
  const [step, setStep] = useState(1);
  const [shipForm, setShipForm] = useState({ name: defaultName || "", address: "", city: "Nairobi", phone: "" });
  const [shipMethod, setShipMethod] = useState("standard");
  const [placing, setPlacing] = useState(false);

  const shipCost = shipMethod === "express" ? 6.5 : 2.5;
  const shipDays = shipMethod === "express" ? "1-2 days" : "3-5 days";
  const steps = ["Basket", "Shipping", "Delivery", "Review"];

  const place = async () => {
    setPlacing(true);
    try {
      const { order } = await checkoutApi({
        items: cart.map((i) => ({ bookId: i.id, qty: i.qty })),
        shipping: { method: shipMethod, address: shipForm },
        buyerName: shipForm.name,
      });
      onPlaced(order);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000066", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 20 }}>
      <div style={{ background: "#fffdf8", borderRadius: 14, padding: 24, width: 440, maxHeight: "88vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 18 }}>Checkout</div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer" }}><X size={17} /></button>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ height: 4, borderRadius: 4, background: i + 1 <= step ? "#241E11" : PARCH_2, marginBottom: 5 }} />
              <div style={{ fontSize: 9.5, color: i + 1 <= step ? "#241E11" : "#a89a6b" }}>{s}</div>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div>
            {cart.map((i) => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "6px 0", borderBottom: `1px solid ${PARCH_2}` }}>
                <span>{i.title} ×{i.qty}</span><span>{money(i.price * i.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 13.5, paddingTop: 10 }}>
              <span>Subtotal</span><span>{money(total)}</span>
            </div>
            <button onClick={() => setStep(2)} style={{ width: "100%", marginTop: 16, background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Continue to shipping</button>
          </div>
        )}

        {step === 2 && (
          <div>
            <SField label="Full name" value={shipForm.name} onChange={(v) => setShipForm((f) => ({ ...f, name: v }))} />
            <SField label="Delivery address" value={shipForm.address} onChange={(v) => setShipForm((f) => ({ ...f, address: v }))} />
            <SField label="City / town" value={shipForm.city} onChange={(v) => setShipForm((f) => ({ ...f, city: v }))} />
            <SField label="Phone number" value={shipForm.phone} onChange={(v) => setShipForm((f) => ({ ...f, phone: v }))} />
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 9, padding: "11px", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><ArrowLeft size={13} /> Back</button>
              <button onClick={() => setStep(3)} disabled={!shipForm.address} style={{ flex: 2, background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: shipForm.address ? 1 : 0.5 }}>Continue to delivery</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            {[{ id: "standard", label: "Standard delivery", cost: 2.5, days: "3-5 days" }, { id: "express", label: "Express delivery", cost: 6.5, days: "1-2 days" }].map((m) => (
              <button key={m.id} onClick={() => setShipMethod(m.id)} style={{
                width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 14px", marginBottom: 10,
                borderRadius: 10, border: `1.5px solid ${shipMethod === m.id ? "#241E11" : PARCH_2}`, background: shipMethod === m.id ? "#f3ecd9" : "transparent", cursor: "pointer",
              }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600 }}><Truck size={15} />{m.label}<span style={{ fontWeight: 400, color: "#8a7c52", fontSize: 11 }}>({m.days})</span></span>
                <span style={{ fontWeight: 700, fontSize: 13 }}>{money(m.cost)}</span>
              </button>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={() => setStep(2)} style={{ flex: 1, background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 9, padding: "11px", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><ArrowLeft size={13} /> Back</button>
              <button onClick={() => setStep(4)} style={{ flex: 2, background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Review order</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <div style={{ fontSize: 12.5, marginBottom: 10 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Deliver to</div>
              <div style={{ color: "#4a4025" }}>{shipForm.name} · {shipForm.address}, {shipForm.city} · {shipForm.phone}</div>
            </div>
            <div style={{ fontSize: 12.5, marginBottom: 10, display: "flex", justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Truck size={13} />{shipMethod === "express" ? "Express" : "Standard"} delivery</span><span>{shipDays}</span>
            </div>
            <div style={{ borderTop: `1px solid ${PARCH_2}`, paddingTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }}><span>Items subtotal</span><span>{money(total)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 8 }}><span>Shipping</span><span>{money(shipCost)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 14 }}><span>Total</span><span>{money(total + shipCost)}</span></div>
            </div>
            <div style={{ fontSize: 11, color: "#8a7c52", margin: "12px 0", display: "flex", gap: 6 }}><CreditCard size={13} style={{ flexShrink: 0, marginTop: 1 }} />Payment simulated for this demo — no card details are collected.</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setStep(3)} style={{ flex: 1, background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 9, padding: "11px", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><ArrowLeft size={13} /> Back</button>
              <button onClick={place} disabled={placing} style={{ flex: 2, background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{placing ? "Placing…" : "Place order"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SField({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ fontSize: 10.5, color: "#8a7c52", display: "block", marginBottom: 4 }}>{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", background: "#fff", border: `1px solid ${PARCH_2}`, borderRadius: 7, padding: "8px 9px", fontSize: 12.5 }} />
    </div>
  );
}
