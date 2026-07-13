import { useEffect, useState } from "react";
import { Search, ChevronDown, MapPin, Truck, Award, TrendingUp, Feather } from "lucide-react";
import { getBooks, searchListings, getSellers } from "../api/client.js";
import { Card, SectionTitle, Mono, MiniTag } from "../components/common/Primitives.jsx";
import { CONDITIONS, HAIR, BRASS, BRASS_SOFT, TEAL, CRIMSON, MUTED, money } from "../styles/tokens.js";

export default function MarketplacePage() {
  const [books, setBooks] = useState([]);
  const [listings, setListings] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [q, setQ] = useState("");
  const [cond, setCond] = useState("Any");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    getBooks().then(setBooks);
    getSellers().then(setSellers);
    searchListings({}).then(setListings);
  }, []);

  const filteredBooks = books.filter((b) => (b.title + b.author).toLowerCase().includes(q.toLowerCase()));
  const topSellers = [...sellers].sort((a, b) => b.sales - a.sales).slice(0, 5);

  return (
    <div>
      <SectionTitle eyebrow="AbeBooks-style listings" title="Marketplace"
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ position: "relative" }}>
              <Search size={14} color={MUTED} style={{ position: "absolute", left: 10, top: 10 }} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, author, ISBN"
                style={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, padding: "8px 12px 8px 30px", color: "#E9E5D8", fontSize: 12.5, width: 220 }} />
            </div>
            <select value={cond} onChange={(e) => setCond(e.target.value)} style={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, padding: "8px 10px", color: "#E9E5D8", fontSize: 12.5 }}>
              <option>Any</option>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        } />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filteredBooks.map((b) => {
            const offers = listings.filter((l) => l.bookId === b.id && (cond === "Any" || l.condition === cond)).sort((a, c) => a.price - c.price);
            if (offers.length === 0) return null;
            const isOpen = expanded === b.id;
            return (
              <Card key={b.id} style={{ padding: 0, overflow: "hidden" }}>
                <button onClick={() => setExpanded(isOpen ? null : b.id)} style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: 16, display: "flex", gap: 14, alignItems: "center", textAlign: "left" }}>
                  <div style={{ width: 34, height: 48, borderRadius: 3, background: b.spine, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{b.title}</div>
                    <div style={{ fontSize: 11.5, color: MUTED }}>{b.author} · ISBN {b.isbn}</div>
                    <div style={{ fontSize: 11, color: MUTED, marginTop: 3 }}>{offers.length} offer{offers.length > 1 ? "s" : ""} from {new Set(offers.map((o) => o.sellerId)).size} sellers</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10.5, color: MUTED }}>from</div>
                    <Mono color={BRASS}>{money(offers[0].price)}</Mono>
                  </div>
                  <ChevronDown size={16} color={MUTED} style={{ transform: isOpen ? "rotate(180deg)" : "none" }} />
                </button>
                {isOpen && (
                  <div style={{ borderTop: `1px solid ${HAIR}` }}>
                    {offers.map((o) => (
                      <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: `1px solid ${HAIR}` }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 600 }}>{o.seller.name} {o.seller.badge === "Shop-owned" && <span style={{ color: BRASS }}>· Shop-owned</span>}</div>
                          <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 3, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>★ {o.seller.rating}</span>
                            <span style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 3 }}><MapPin size={10} />{o.seller.location}</span>
                            <span style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 3 }}><Truck size={10} />{o.shipping.label} · {money(o.shipping.cost)}</span>
                          </div>
                          <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                            <MiniTag>{o.binding}</MiniTag>
                            {o.firstEdition && <MiniTag color={BRASS}>First edition</MiniTag>}
                            {o.signed && <MiniTag color={CRIMSON}><Feather size={9} style={{ marginRight: 3 }} />Signed copy</MiniTag>}
                          </div>
                        </div>
                        <span style={{ fontSize: 10.5, padding: "3px 9px", borderRadius: 20, background: `${TEAL}15`, color: TEAL }}>{o.condition}</span>
                        <Mono color="#E9E5D8">{money(o.price)}</Mono>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>
              <Award size={14} color={BRASS} /> Top sellers
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {topSellers.map((s, i) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Mono color={BRASS}>{String(i + 1).padStart(2, "0")}</Mono>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: MUTED }}>★ {s.rating} · {s.sales.toLocaleString()} sales</div>
                  </div>
                  <span style={{ fontSize: 9.5, padding: "2px 7px", borderRadius: 20, background: BRASS_SOFT, color: BRASS }}>{s.badge}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>
              <TrendingUp size={14} color={TEAL} /> Top books
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {[...books].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5).map((b, i) => (
                <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Mono color={TEAL}>{String(i + 1).padStart(2, "0")}</Mono>
                  <div style={{ flex: 1, fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.title}</div>
                  <span style={{ fontSize: 11, color: MUTED }}>{b.sold} sold</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
