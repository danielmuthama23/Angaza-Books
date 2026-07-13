import { useEffect, useState } from "react";
import { Store, SlidersHorizontal, Heart, PackageCheck, Lightbulb, LogOut, Eye, Truck } from "lucide-react";
import { getBooks, getSellers, getWishlist, toggleWishlist as toggleWishlistApi, myOrders } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/useCart.js";
import CartPanel from "../components/checkout/CartPanel.jsx";
import CheckoutFlow from "../components/checkout/CheckoutFlow.jsx";
import OrderTracker from "../components/checkout/OrderTracker.jsx";
import BookDetailModal from "../components/marketplace/BookDetailModal.jsx";
import SellerModal from "../components/marketplace/SellerModal.jsx";
import AdvancedSearch from "../components/marketplace/AdvancedSearch.jsx";
import AIAssistant from "../components/ai/AIAssistant.jsx";
import { CATS, PARCH, PARCH_2, PARCH_INK, BRASS, money } from "../styles/tokens.js";

export default function StorefrontPage() {
  const { user, signOut } = useAuth();
  const { cart, addToCart, changeQty, removeFromCart, clearCart, total } = useCart();
  const [cat, setCat] = useState("All");
  const [view, setView] = useState("shop"); // shop | search | wishlist | orders
  const [books, setBooks] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [activeBook, setActiveBook] = useState(null);
  const [activeSeller, setActiveSeller] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    getBooks().then(setBooks);
    getSellers().then(setSellers);
    getWishlist().then((books) => setWishlist(books.map((b) => b.id)));
    myOrders().then(setOrders);

    const socket = getSocket();
    const onOrderUpdate = (order) => setOrders((os) => os.map((o) => (o.id === order.id ? order : o)));
    const onBooksBulk = (updated) => setBooks((bs) => bs.map((b) => updated.find((u) => u.id === b.id) || b));
    socket.on("orders:updated", onOrderUpdate);
    socket.on("books:bulk-updated", onBooksBulk);
    return () => {
      socket.off("orders:updated", onOrderUpdate);
      socket.off("books:bulk-updated", onBooksBulk);
    };
  }, []);

  const openBook = (b) => { setActiveBook(b); setRecentlyViewed((r) => [b.id, ...r.filter((id) => id !== b.id)].slice(0, 6)); };
  const toggleWishlist = async (bookId) => setWishlist(await toggleWishlistApi(bookId));

  const visibleBooks = books.filter((b) => cat === "All" || b.category === cat);
  const topBooks = [...books].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 4);
  const topSellers = [...sellers].sort((a, b) => b.sales - a.sales).slice(0, 3);

  const NAVS = [
    { id: "shop", label: "Shop", icon: Store },
    { id: "search", label: "Advanced search", icon: SlidersHorizontal },
    { id: "wishlist", label: `Wishlist${wishlist.length ? ` (${wishlist.length})` : ""}`, icon: Heart },
    { id: "orders", label: `My orders${orders.length ? ` (${orders.length})` : ""}`, icon: PackageCheck },
  ];

  return (
    <div style={{ minHeight: "100vh", background: PARCH, color: PARCH_INK, fontFamily: "Inter, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 26px", borderBottom: `1px solid ${PARCH_2}`, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "#241E11", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Lightbulb size={16} color={BRASS} />
          </div>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 19 }}>Angaza Books</div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {NAVS.map((n) => {
            const Icon = n.icon; const active = view === n.id;
            return (
              <button key={n.id} onClick={() => setView(n.id)} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                background: active ? "#241E11" : "transparent", color: active ? PARCH : "#6b5f3f", fontSize: 12, fontWeight: 600,
              }}><Icon size={13} />{n.label}</button>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 12.5, color: "#6b5f3f" }}>Hi, {user?.name}</span>
          <button onClick={signOut} style={{ fontSize: 12, color: "#6b5f3f", background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 8, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {view === "shop" && (
        <>
          <div style={{ display: "flex", gap: 8, padding: "16px 26px 0", flexWrap: "wrap" }}>
            {["All", ...CATS].map((c) => (
              <button key={c} onClick={() => setCat(c)} style={{
                padding: "8px 15px", borderRadius: 22, border: `1px solid ${cat === c ? "#241E11" : PARCH_2}`,
                background: cat === c ? "#241E11" : "transparent", color: cat === c ? PARCH : "#4a4025", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}>{c}</button>
            ))}
          </div>

          <div style={{ padding: "18px 26px 0", display: "flex", gap: 14, overflowX: "auto" }}>
            {topBooks.map((b, i) => (
              <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 8, background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 10, padding: "8px 12px", flexShrink: 0 }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 11, color: "#a5760f" }}>#{i + 1}</span>
                <div style={{ width: 10, height: 14, borderRadius: 2, background: b.spine }} />
                <span style={{ fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap" }}>{b.title}</span>
                <span style={{ fontSize: 10.5, color: "#8a7c52" }}>{b.sold} sold</span>
              </div>
            ))}
          </div>

          {recentlyViewed.length > 0 && (
            <div style={{ padding: "14px 26px 0", display: "flex", gap: 10, alignItems: "center", overflowX: "auto" }}>
              <span style={{ fontSize: 11, color: "#8a7c52", display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}><Eye size={12} />Recently viewed:</span>
              {recentlyViewed.map((id) => {
                const b = books.find((x) => x.id === id); if (!b) return null;
                return <button key={id} onClick={() => openBook(b)} style={{ fontSize: 11, background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 20, padding: "4px 10px", cursor: "pointer", color: "#4a4025", flexShrink: 0 }}>{b.title}</button>;
              })}
            </div>
          )}

          <div style={{ display: "flex", gap: 20, padding: 26 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
                {visibleBooks.map((b) => (
                  <div key={b.id} style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 8, position: "relative" }}>
                    <button onClick={() => toggleWishlist(b.id)} style={{ position: "absolute", top: 10, right: 10, background: "transparent", border: "none", cursor: "pointer" }}>
                      <Heart size={16} color={wishlist.includes(b.id) ? "#b8433a" : "#c9bc94"} fill={wishlist.includes(b.id) ? "#b8433a" : "none"} />
                    </button>
                    <button onClick={() => openBook(b)} style={{ all: "unset", cursor: "pointer" }}>
                      <div style={{ width: "100%", height: 74, borderRadius: 6, background: b.spine, boxShadow: "3px 3px 0 rgba(0,0,0,.12)" }} />
                      <div style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: 14.5, lineHeight: 1.25, marginTop: 8 }}>{b.title}</div>
                      <div style={{ fontSize: 11.5, color: "#7a6d47" }}>{b.author}</div>
                    </button>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "IBM Plex Mono, monospace", fontWeight: 600, fontSize: 13 }}>{money(b.price)}</span>
                      <span style={{ fontSize: 10.5, color: b.stock === 0 ? "#b8433a" : b.stock <= b.threshold ? "#a5760f" : "#5c8a5c" }}>
                        {b.stock === 0 ? "Sold out direct" : `${b.stock} left`}
                      </span>
                    </div>
                    <button onClick={() => openBook(b)} style={{ fontSize: 10.5, color: "#7a6d47", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
                      View seller offers →
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <CartPanel cart={cart} total={total} changeQty={changeQty} removeFromCart={removeFromCart} onCheckout={() => setCheckoutOpen(true)} justPaid={justPaid} topSellers={topSellers} onSeller={setActiveSeller} />
          </div>
        </>
      )}

      {view === "search" && <AdvancedSearch onOpenBook={openBook} onOpenSeller={setActiveSeller} addToCart={addToCart} />}

      {view === "wishlist" && (
        <div style={{ padding: 26 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Your want list</div>
          {wishlist.length === 0 && <div style={{ color: "#8a7c52", fontSize: 13 }}>Tap the heart on any title to save it here for later.</div>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
            {wishlist.map((id) => {
              const b = books.find((x) => x.id === id); if (!b) return null;
              return (
                <div key={id} style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 12, padding: 14 }}>
                  <div style={{ width: "100%", height: 70, borderRadius: 6, background: b.spine, marginBottom: 8 }} />
                  <div style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: 13.5 }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: "#7a6d47", marginBottom: 8 }}>{b.author}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => addToCart(b)} disabled={b.stock === 0} style={{ flex: 1, background: "#241E11", color: PARCH, border: "none", borderRadius: 6, padding: "7px", fontSize: 11.5, cursor: "pointer", opacity: b.stock === 0 ? 0.5 : 1 }}>Add</button>
                    <button onClick={() => toggleWishlist(id)} style={{ background: "transparent", border: `1px solid ${PARCH_2}`, borderRadius: 6, padding: "7px 9px", cursor: "pointer" }}><Heart size={13} color="#b8433a" fill="#b8433a" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "orders" && (
        <div style={{ padding: 26 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 20, marginBottom: 16 }}>My orders</div>
          {orders.length === 0 && <div style={{ color: "#8a7c52", fontSize: 13 }}>Your confirmed purchases and shipping status will show up here.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {orders.map((o) => (
              <div key={o.id} style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 12, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>Order {o.id}</div>
                    <div style={{ fontSize: 11, color: "#8a7c52" }}>{new Date(o.createdAt).toLocaleString()} · {o.items.reduce((a, i) => a + i.qty, 0)} item(s) · {money(o.total)}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "#8a7c52", textAlign: "right" }}>
                    <Truck size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />{o.shipMethod === "express" ? "Express" : "Standard"} · {o.shipDays}
                  </div>
                </div>
                <OrderTracker status={o.status} />
                <div style={{ marginTop: 10, fontSize: 11.5, color: "#7a6d47" }}>{o.items.map((i) => `${i.title} ×${i.qty}`).join(", ")}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeBook && (
        <BookDetailModal book={activeBook} wishlist={wishlist} onWishlist={toggleWishlist} onSeller={setActiveSeller} onClose={() => setActiveBook(null)} onAdd={() => addToCart(activeBook)} />
      )}
      {activeSeller && <SellerModal seller={activeSeller} onClose={() => setActiveSeller(null)} onAdd={addToCart} />}
      {checkoutOpen && (
        <CheckoutFlow cart={cart} total={total} defaultName={user?.name}
          onClose={() => setCheckoutOpen(false)}
          onPlaced={(order) => { setOrders((os) => [order, ...os]); clearCart(); setCheckoutOpen(false); setJustPaid(true); setTimeout(() => setJustPaid(false), 2200); }} />
      )}

      <AIAssistant theme="light" />
    </div>
  );
}
