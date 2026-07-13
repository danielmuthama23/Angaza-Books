import { PANEL, HAIR, BRASS, TEAL, MUTED } from "../../styles/tokens.js";

export function SectionTitle({ eyebrow, title, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
      <div>
        <div style={{ fontSize: 11, letterSpacing: 1.6, textTransform: "uppercase", color: BRASS, fontWeight: 600, marginBottom: 4 }}>{eyebrow}</div>
        <h1 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 26, margin: 0 }}>{title}</h1>
      </div>
      {right}
    </div>
  );
}

export function Card({ children, style }) {
  return <div style={{ background: PANEL, border: `1px solid ${HAIR}`, borderRadius: 12, padding: 18, ...style }}>{children}</div>;
}

export function Stamp({ status }) {
  const map = { confirmed: { c: TEAL, t: "Confirmed" }, pending: { c: BRASS, t: "Pending" } };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10.5, fontWeight: 700,
      color: s.c, border: `1px solid ${s.c}55`, background: `${s.c}15`, borderRadius: 20, padding: "3px 9px", letterSpacing: 0.4, textTransform: "uppercase",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: 5, background: s.c }} />
      {s.t}
    </span>
  );
}

export function Mono({ children, color }) {
  return <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 12, color: color || MUTED }}>{children}</span>;
}

export function MiniTag({ children, color }) {
  const c = color || MUTED;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontSize: 9.5, padding: "2px 7px", borderRadius: 5, background: `${c}15`, color: c, border: `1px solid ${c}33`, fontWeight: 600 }}>
      {children}
    </span>
  );
}
