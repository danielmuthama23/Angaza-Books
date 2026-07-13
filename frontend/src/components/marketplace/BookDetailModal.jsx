import { useEffect, useState } from "react";
import { X, Heart, Feather } from "lucide-react";
import { listingsForBook } from "../../api/client.js";
import { PARCH_2, money } from "../../styles/tokens.js";

export default function BookDetailModal({ book, wishlist, onWishlist, onSeller, onClose, onAdd }) {
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    listingsForBook(book.id).then(setOffers);
  }, [book.id]);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "#00000055", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 55, padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fffdf8", borderRadius: 14, padding: 22, width: 480, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
          <div style={{ width: 60, height: 84, borderRadius: 4, background: book.spine, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 18 }}>{book.title}</div>
              <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer" }}><X size={17} /></button>
            </div>
            <div style={{ fontSize: 12.5, color: "#7a6d47", marginBottom: 6 }}>{book.author} · {book.publisher}, {book.year}</div>
            <button onClick={() => onWishlist(book.id)} style={{ display: "flex", alignItems: "center", gap: 5, background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 20, padding: "5px 10px", fontSize: 11, cursor: "pointer" }}>
              <Heart size={12} color={wishlist.includes(book.id) ? "#b8433a" : "#8a7c52"} fill={wishlist.includes(book.id) ? "#b8433a" : "none"} />
              {wishlist.includes(book.id) ? "Saved to want list" : "Add to want list"}
            </button>
          </div>
        </div>
        <p style={{ fontSize: 12.5, color: "#4a4025", lineHeight: 1.6, marginBottom: 14 }}>{book.desc}</p>
        <div style={{ fontSize: 11, color: "#8a7c52", marginBottom: 14, display: "flex", gap: 14, flexWrap: "wrap" }}>
          <span>ISBN {book.isbn}</span><span>Category: {book.category}</span><span>{book.stock} direct-from-shop</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>All copies ({offers.length})</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {offers.map((o) => (
            <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${PARCH_2}` }}>
              <div style={{ flex: 1 }}>
                <button onClick={() => onSeller(o.seller)} style={{ all: "unset", cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>{o.seller.name}</button>
                <div style={{ fontSize: 10.5, color: "#8a7c52" }}>
                  ★ {o.seller.rating} · {o.condition} · {o.binding}{o.firstEdition ? " · First edition" : ""}{o.signed ? " · Signed" : ""}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "IBM Plex Mono, monospace", fontWeight: 700, fontSize: 13 }}>{money(o.price)}</div>
                <div style={{ fontSize: 10, color: "#8a7c52" }}>+{money(o.shipping.cost)} · {o.shipping.days}</div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={onAdd} disabled={book.stock === 0} style={{ width: "100%", background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: book.stock === 0 ? 0.5 : 1 }}>
          {book.stock === 0 ? "Notify me when back in stock" : "Add shop copy to basket"}
        </button>
      </div>
    </div>
  );
}
