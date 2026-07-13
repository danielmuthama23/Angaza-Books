import { useEffect, useState } from "react";
import { getLedger, allOrders, confirmOrder as confirmOrderApi } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { Card, SectionTitle, Mono, Stamp } from "../components/common/Primitives.jsx";
import { HAIR, TEAL, MUTED, money } from "../styles/tokens.js";

export default function SalesOrdersPage() {
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    getLedger().then(setLedger);
    const socket = getSocket();
    const onNew = (entry) => setLedger((l) => [entry, ...l]);
    const onConfirmed = () => getLedger().then(setLedger);
    socket.on("ledger:new", onNew);
    socket.on("ledger:confirmed", onConfirmed);
    return () => {
      socket.off("ledger:new", onNew);
      socket.off("ledger:confirmed", onConfirmed);
    };
  }, []);

  const sales = ledger.filter((c) => c.type === "sale");

  return (
    <div>
      <SectionTitle eyebrow="Transactions" title="Sales & orders" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#0E1017" }}>
              {["Title", "Buyer", "Qty", "Amount", "Tx hash", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "11px 16px", fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id} style={{ borderTop: `1px solid ${HAIR}` }}>
                <td style={{ padding: "11px 16px" }}>{s.title}</td>
                <td style={{ padding: "11px 16px", color: MUTED }}>{s.buyer || "Walk-in"}</td>
                <td style={{ padding: "11px 16px" }}>{s.qty}</td>
                <td style={{ padding: "11px 16px" }}><Mono color="#E9E5D8">{money(s.amount)}</Mono></td>
                <td style={{ padding: "11px 16px" }}><Mono>{s.shortHash}</Mono></td>
                <td style={{ padding: "11px 16px" }}><Stamp status={s.status} /></td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={6} style={{ padding: 30, textAlign: "center", color: MUTED }}>No sales yet. Purchases from the kiosk or storefront will appear here.</td></tr>}
          </tbody>
        </table>
      </Card>
      <div style={{ marginTop: 10, fontSize: 11, color: MUTED }}>
        Ledger entries confirm automatically ~1.8s after checkout (simulating Hedera consensus). Full order objects with shipping/tracking live under <Mono>/api/orders</Mono>.
      </div>
    </div>
  );
}
