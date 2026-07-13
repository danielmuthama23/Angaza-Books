import { useState } from "react";
import { SlidersHorizontal, Feather } from "lucide-react";
import { searchListings } from "../../api/client.js";
import { BINDINGS, SORTS, PARCH_2, money } from "../../styles/tokens.js";
import { MiniTag } from "../common/Primitives.jsx";

const PUBLISHERS = ["Baobab & Quill Press", "Harbor Line Editions", "Meridian House", "Tuli Books Co-op"];
const emptyFilters = { keyword: "", author: "", isbn: "", publisher: "Any", binding: "Any", minPrice: "", maxPrice: "", minYear: "", firstOnly: false, signedOnly: false };

export default function AdvancedSearch({ onOpenBook, onOpenSeller, addToCart }) {
  const [filters, setFilters] = useState(emptyFilters);
  const [sortBy, setSortBy] = useState(SORTS[0]);
  const [results, setResults] = useState(null);

  const run = async () => {
    const params = {
      keyword: filters.keyword, author: filters.author, isbn: filters.isbn,
      publisher: filters.publisher, binding: filters.binding,
      minPrice: filters.minPrice || undefined, maxPrice: filters.maxPrice || undefined, minYear: filters.minYear || undefined,
      firstOnly: filters.firstOnly, signedOnly: filters.signedOnly, sort: sortBy,
    };
    setResults(await searchListings(params));
  };

  return (
    <div style={{ padding: 26, display: "flex", gap: 20 }}>
      <div style={{ width: 300, flexShrink: 0, background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 14, padding: 18, height: "fit-content" }}>
        <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 16, marginBottom: 14, display: "flex", alignItems: "center", gap: 7 }}>
          <SlidersHorizontal size={16} /> Advanced search
        </div>
        <SField label="Keyword" value={filters.keyword} onChange={(v) => setFilters((f) => ({ ...f, keyword: v }))} />
        <SField label="Author" value={filters.author} onChange={(v) => setFilters((f) => ({ ...f, author: v }))} />
        <SField label="ISBN" value={filters.isbn} onChange={(v) => setFilters((f) => ({ ...f, isbn: v }))} />
        <SSelect label="Publisher" value={filters.publisher} options={["Any", ...PUBLISHERS]} onChange={(v) => setFilters((f) => ({ ...f, publisher: v }))} />
        <SSelect label="Binding" value={filters.binding} options={["Any", ...BINDINGS]} onChange={(v) => setFilters((f) => ({ ...f, binding: v }))} />
        <div style={{ display: "flex", gap: 8 }}>
          <SField label="Min price" value={filters.minPrice} onChange={(v) => setFilters((f) => ({ ...f, minPrice: v }))} type="number" />
          <SField label="Max price" value={filters.maxPrice} onChange={(v) => setFilters((f) => ({ ...f, maxPrice: v }))} type="number" />
        </div>
        <SField label="Published after (year)" value={filters.minYear} onChange={(v) => setFilters((f) => ({ ...f, minYear: v }))} type="number" />
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, margin: "10px 0", cursor: "pointer" }}>
          <input type="checkbox" checked={filters.firstOnly} onChange={(e) => setFilters((f) => ({ ...f, firstOnly: e.target.checked }))} /> First editions only
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 16, cursor: "pointer" }}>
          <input type="checkbox" checked={filters.signedOnly} onChange={(e) => setFilters((f) => ({ ...f, signedOnly: e.target.checked }))} /> Signed copies only
        </label>
        <button onClick={run} style={{ width: "100%", background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 9, padding: "11px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Search catalogue</button>
        <button onClick={() => { setFilters(emptyFilters); setResults(null); }} style={{ width: "100%", background: "transparent", color: "#8a7c52", border: "none", padding: "10px", fontSize: 11.5, cursor: "pointer" }}>Clear filters</button>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, color: "#6b5f3f" }}>{results ? `${results.length} matching copies` : "Set filters and search the full catalogue"}</div>
          {results && (
            <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); run(); }} style={{ background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 8, padding: "7px 10px", fontSize: 12 }}>
              {SORTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {results?.map((l) => (
            <div key={l.id} style={{ display: "flex", gap: 14, background: "#fffdf8", border: `1px solid ${PARCH_2}`, borderRadius: 12, padding: 14, alignItems: "center" }}>
              <div style={{ width: 34, height: 48, borderRadius: 3, background: l.book.spine, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <button onClick={() => onOpenBook(l.book)} style={{ all: "unset", cursor: "pointer", fontWeight: 600, fontSize: 13.5 }}>{l.book.title}</button>
                <div style={{ fontSize: 11.5, color: "#7a6d47" }}>{l.book.author} · {l.book.publisher}, {l.book.year}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  <MiniTag color="#8a7c52">{l.binding}</MiniTag>
                  <MiniTag color="#8a7c52">{l.condition}</MiniTag>
                  {l.firstEdition && <MiniTag color="#a5760f">First edition</MiniTag>}
                  {l.signed && <MiniTag color="#b8433a"><Feather size={9} style={{ marginRight: 3 }} />Signed</MiniTag>}
                </div>
                <button onClick={() => onOpenSeller(l.seller)} style={{ all: "unset", cursor: "pointer", fontSize: 11, color: "#7a6d47", marginTop: 5, display: "block" }}>
                  sold by {l.seller.name} · ★ {l.seller.rating}
                </button>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "IBM Plex Mono, monospace", fontWeight: 700, fontSize: 14 }}>{money(l.price)}</div>
                <div style={{ fontSize: 10.5, color: "#8a7c52" }}>+{money(l.shipping.cost)} ship</div>
                <button onClick={() => addToCart(l.book)} style={{ marginTop: 6, background: "#241E11", color: "#F1E8D6", border: "none", borderRadius: 6, padding: "6px 11px", fontSize: 11.5, cursor: "pointer" }}>Add to basket</button>
              </div>
            </div>
          ))}
          {results && results.length === 0 && <div style={{ textAlign: "center", color: "#8a7c52", padding: 30 }}>No copies match those filters. Try widening your search.</div>}
        </div>
      </div>
    </div>
  );
}

function SField({ label, value, onChange, type = "text" }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ fontSize: 10.5, color: "#8a7c52", display: "block", marginBottom: 4 }}>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", background: "#fff", border: `1px solid ${PARCH_2}`, borderRadius: 7, padding: "8px 9px", fontSize: 12.5 }} />
    </div>
  );
}
function SSelect({ label, value, options, onChange }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ fontSize: 10.5, color: "#8a7c52", display: "block", marginBottom: 4 }}>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", background: "#fff", border: `1px solid ${PARCH_2}`, borderRadius: 7, padding: "8px 9px", fontSize: 12.5 }}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
