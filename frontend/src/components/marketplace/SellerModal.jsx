import { useEffect, useState } from "react";
import { X, Star, MapPin, Calendar } from "lucide-react";
import { getSellerStorefront } from "../../api/client.js";
import { PARCH_2, money } from "../../styles/tokens.js";

export default function SellerModal({ seller, onClose, onAdd }) {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    getSellerStorefront(seller.id).then((r) => setListings(r.listings));
  }, [seller.id]);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "#00000055", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 56, padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fffdf8", borderRadius: 14, padding: 22, width: 440, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 18 }}>{seller.name}</div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer" }}><X size={17} /></button>
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#7a6d47", marginBottom: 6, flexWrap: "wrap" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Star size={12} color="#a5760f" fill="#a5760f" />{seller.rating} rating</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} />{seller.location}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={12} />Selling since {seller.since}</span>
        </div>
        <span style={{ fontSize: 10.5, padding: "3px 9px", borderRadius: 20, background: "#f3ecd9", color: "#a5760f", display: "inline-block", marginBottom: 14 }}>
          {seller.badge} · {seller.sales.toLocaleString()} lifetime sales
        </span>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{listings.length} listings from this seller</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {listings.map((l) => (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${PARCH_2}` }}>
              <div style={{ width: 24, height: 34, borderRadius: 3, background: l.book.spine, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{l.book.title}</div>
                <div style={{ fontSize: 10.5, color: "#8a7c52" }}>{l.condition} · {l.binding}</div>
              </div>
              <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 12.5 }}>{money(l.price)}</span>
              <button onClick={() => onAdd(l.book)} style={{ background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 6, padding: "6px 10px", fontSize: 11, cursor: "pointer" }}>Add</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
