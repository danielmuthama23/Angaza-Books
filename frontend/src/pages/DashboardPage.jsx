import { useEffect, useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, Package, AlertTriangle, Link2, Hash, Award } from "lucide-react";
import { getBooks, getLedger } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { Card, SectionTitle, Mono } from "../components/common/Primitives.jsx";
import { CATS, CAT_COLOR, HAIR, TEAL, BRASS, CRIMSON, MUTED, money } from "../styles/tokens.js";

export default function DashboardPage() {
  const [books, setBooks] = useState([]);
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    getBooks().then(setBooks);
    getLedger().then(setLedger);
    const socket = getSocket();
    const onLedger = (entry) => setLedger((l) => [entry, ...l]);
    const onBooks = (book) => setBooks((bs) => bs.map((b) => (b.id === book.id ? book : b)));
    socket.on("ledger:new", onLedger);
    socket.on("books:updated", onBooks);
    return () => {
      socket.off("ledger:new", onLedger);
      socket.off("books:updated", onBooks);
    };
  }, []);

  const sales = ledger.filter((c) => c.type === "sale");
  const revenue = sales.reduce((a, s) => a + (s.amount || 0), 0);
  const totalStock = books.reduce((a, b) => a + b.stock, 0);
  const lowStock = books.filter((b) => b.stock <= b.threshold);
  const catData = CATS.map((cat) => ({ name: cat, value: books.filter((b) => b.category === cat).reduce((a, b) => a + b.stock, 0) }));
  const salesByCat = CATS.map((cat) => ({ name: cat, sales: sales.filter((s) => books.find((b) => b.title === s.title)?.category === cat).length }));
  const topBooks = [...books].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5);

  return (
    <div>
      <SectionTitle eyebrow="Overview" title="Shop dashboard" right={<LiveDot />} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        <Metric label="Ledger revenue" value={money(revenue)} sub={`${sales.length} sales recorded`} accent={BRASS} icon={TrendingUp} />
        <Metric label="Books in stock" value={totalStock} sub={`${books.length} titles`} accent={TEAL} icon={Package} />
        <Metric label="Low-stock alerts" value={lowStock.length} sub="below threshold" accent={CRIMSON} icon={AlertTriangle} />
        <Metric label="Chain blocks" value={ledger.length} sub="immutable records" accent="#7C8CF0" icon={Link2} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>Stock levels by title</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {books.map((b) => (
              <div key={b.id} style={{ display: "grid", gridTemplateColumns: "160px 1fr 46px", gap: 10, alignItems: "center" }}>
                <div style={{ fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.title}</div>
                <div style={{ height: 7, borderRadius: 6, background: "#0E1017", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.min(100, (b.stock / 24) * 100)}%`, background: b.stock === 0 ? CRIMSON : b.stock <= b.threshold ? BRASS : TEAL, borderRadius: 6 }} />
                </div>
                <Mono color={b.stock === 0 ? CRIMSON : "#E9E5D8"}>{b.stock}</Mono>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>Stock by category</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={72} paddingAngle={3}>
                {catData.map((d, i) => <Cell key={i} fill={CAT_COLOR[d.name]} strokeWidth={2} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>Sales by category</div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={salesByCat}>
              <CartesianGrid stroke={HAIR} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} axisLine={{ stroke: HAIR }} tickLine={false} />
              <YAxis tick={{ fill: MUTED, fontSize: 11 }} axisLine={{ stroke: HAIR }} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0E1017", border: `1px solid ${HAIR}`, borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="sales" radius={[5, 5, 0, 0]}>
                {salesByCat.map((d, i) => <Cell key={i} fill={CAT_COLOR[d.name]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>
            <Hash size={13} color={BRASS} /> Live ledger feed
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 190, overflowY: "auto" }}>
            {ledger.slice(0, 8).map((c) => <ChainRow key={c.id} c={c} />)}
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>
          <Award size={14} color={BRASS} /> Top books this season
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
          {topBooks.map((b, i) => (
            <div key={b.id} style={{ textAlign: "center" }}>
              <div style={{ width: "100%", height: 60, borderRadius: 6, background: b.spine, marginBottom: 8 }} />
              <Mono color={BRASS}>#{i + 1}</Mono>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>{b.title}</div>
              <div style={{ fontSize: 10.5, color: MUTED }}>{b.sold} sold</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function LiveDot() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: TEAL, background: `${TEAL}15`, border: `1px solid ${TEAL}44`, borderRadius: 20, padding: "6px 12px" }}>
      <span style={{ width: 7, height: 7, borderRadius: 7, background: TEAL, boxShadow: `0 0 0 4px ${TEAL}22` }} />
      Network synced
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
function ChainRow({ c }) {
  const typeColor = c.type === "sale" ? BRASS : c.type === "stock" ? TEAL : CRIMSON;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, padding: "5px 0" }}>
      <span style={{ width: 6, height: 6, borderRadius: 6, background: typeColor, flexShrink: 0 }} />
      <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {c.type === "sale" ? "Sold" : c.type === "stock" ? "Restocked" : "Security"} · {c.title}{c.qty ? ` ×${c.qty}` : ""}
      </span>
      <Mono>{c.shortHash}</Mono>
    </div>
  );
}
