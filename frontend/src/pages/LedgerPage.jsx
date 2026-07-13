import { useEffect, useState } from "react";
import { getLedger } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { Card, SectionTitle, Mono, Stamp } from "../components/common/Primitives.jsx";
import { HAIR, PANEL, BRASS, TEAL, CRIMSON, money } from "../styles/tokens.js";

export default function LedgerPage() {
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    getLedger().then(setLedger);
    const socket = getSocket();
    const onNew = (entry) => setLedger((l) => [entry, ...l]);
    const onConfirmed = () => getLedger().then(setLedger);
    socket.on("ledger:new", onNew);
    socket.on("ledger:confirmed", onConfirmed);
    socket.on("orders:confirmed", onConfirmed);
    return () => {
      socket.off("ledger:new", onNew);
      socket.off("ledger:confirmed", onConfirmed);
      socket.off("orders:confirmed", onConfirmed);
    };
  }, []);

  return (
    <div>
      <SectionTitle eyebrow="Hedera Hashgraph" title="Immutable ledger" right={<Mono color={TEAL}>{ledger.length} blocks · synced</Mono>} />
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {ledger.map((c, i) => (
          <div key={c.id} style={{ display: "flex", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20 }}>
              <div style={{ width: 10, height: 10, borderRadius: 10, background: c.type === "sale" ? BRASS : c.type === "stock" ? TEAL : CRIMSON, marginTop: 22, flexShrink: 0, boxShadow: `0 0 0 3px ${PANEL}` }} />
              {i !== ledger.length - 1 && <div style={{ flex: 1, width: 2, background: HAIR }} />}
            </div>
            <Card style={{ flex: 1, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {c.type === "sale" ? "Sale recorded" : c.type === "stock" ? "Stock added" : "Security event"} — {c.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#8B8FA3", marginTop: 2 }}>
                    {c.network !== "simulated" ? `Hedera ${c.network} · topic ${c.topicId}` : "Simulated ledger (local dev mode)"} · {new Date(c.time).toLocaleString()}
                    {c.buyer ? ` · buyer: ${c.buyer}` : ""}
                  </div>
                </div>
                <Stamp status={c.status} />
              </div>
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${HAIR}`, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                <Mono>{c.shortHash} · tx {c.hederaTxId}</Mono>
                {c.amount != null && <Mono color={BRASS}>{money(c.amount)}</Mono>}
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
