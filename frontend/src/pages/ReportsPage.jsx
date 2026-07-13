import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, BookOpen, Receipt } from "lucide-react";
import { getBooks, getLedger } from "../api/client.js";
import { Card, SectionTitle } from "../components/common/Primitives.jsx";
import { CATS, CAT_COLOR, HAIR, BRASS, MUTED, money } from "../styles/tokens.js";

export default function ReportsPage() {
  const [books, setBooks] = useState([]);
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    getBooks().then(setBooks);
    getLedger().then(setLedger);
  }, []);

  const sales = ledger.filter((c) => c.type === "sale");
  const revenue = sales.reduce((a, s) => a + (s.amount || 0), 0);
  const best = [...books].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5);

  // Bucket confirmed sales by day for the trend line (last 7 distinct days seen, else flat zero series)
  const byDay = {};
  sales.forEach((s) => {
    const day = new Date(s.time).toLocaleDateString();
    byDay[day] = (byDay[day] || 0) + (s.amount || 0);
  });
  const trend = Object.entries(byDay).slice(-7).map(([day, revenue]) => ({ day, revenue: +revenue.toFixed(2) }));

  return (
    <div>
      <SectionTitle eyebrow="Analytics" title="Reports" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 14 }}>
        <Metric label="Total revenue" value={money(revenue)} sub="ledger-confirmed" accent={BRASS} icon={TrendingUp} />
        <Metric label="Titles carried" value={books.length} sub={`${CATS.length} categories`} accent="#3ECFC0" icon={BookOpen} />
        <Metric label="Avg. sale value" value={money(sales.length ? revenue / sales.length : 0)} sub="per transaction" accent="#7C8CF0" icon={Receipt} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 14 }}>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>Revenue trend (by day, from ledger)</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend}>
              <CartesianGrid stroke={HAIR} vertical={false} />
              <XAxis dataKey="day" tick={{ fill: MUTED, fontSize: 11 }} axisLine={{ stroke: HAIR }} tickLine={false} />
              <YAxis tick={{ fill: MUTED, fontSize: 11 }} axisLine={{ stroke: HAIR }} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke={BRASS} strokeWidth={2.4} dot={{ r: 3, fill: BRASS }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>Best sellers (by units sold)</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {best.map((b, i) => (
              <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 12, color: BRASS }}>{String(i + 1).padStart(2, "0")}</span>
                <div style={{ flex: 1, fontSize: 12.5 }}>{b.title}</div>
                <span style={{ fontSize: 10.5, padding: "2px 7px", borderRadius: 20, background: `${CAT_COLOR[b.category]}18`, color: CAT_COLOR[b.category] }}>{b.category}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({ label, value, sub, accent, icon: Icon }) {
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11.5, color: MUTED, marginBottom: 6 }}>{label}</div>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 26 }}>{value}</div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{sub}</div>
        </div>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `${accent}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={16} color={accent} />
        </div>
      </div>
    </Card>
  );
}
