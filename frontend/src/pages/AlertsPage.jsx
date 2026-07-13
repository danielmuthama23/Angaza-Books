import { useEffect, useState } from "react";
import { Bell, ShieldAlert, Package, Clock } from "lucide-react";
import { getAlerts, sendAlert } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { Card, SectionTitle } from "../components/common/Primitives.jsx";
import { CRIMSON, BRASS, MUTED, HAIR } from "../styles/tokens.js";

const sevColor = { critical: CRIMSON, warning: BRASS, urgent: CRIMSON };

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    getAlerts().then(setAlerts);
    const socket = getSocket();
    const onNew = (a) => setAlerts((al) => [a, ...al]);
    socket.on("alerts:new", onNew);
    return () => socket.off("alerts:new", onNew);
  }, []);

  const send = async () => {
    const a = await sendAlert({ title: "Manual check requested", body: "Owner requested a manual camera sweep.", sev: "warning", kind: "security" });
    setAlerts((al) => [a, ...al]);
  };

  return (
    <div>
      <SectionTitle eyebrow="Notifications" title="Alerts"
        right={
          <button onClick={send} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: `1px solid ${HAIR}`, color: "#E9E5D8", fontSize: 12.5, borderRadius: 8, padding: "8px 13px", cursor: "pointer" }}>
            <Bell size={14} /> Send test alert
          </button>
        } />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {alerts.map((a) => (
          <Card key={a.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", borderLeft: `3px solid ${sevColor[a.sev] || BRASS}` }}>
            {a.kind === "security" ? <ShieldAlert size={18} color={sevColor[a.sev]} /> : <Package size={18} color={sevColor[a.sev]} />}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{a.title}</div>
                <div style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 4 }}><Clock size={11} />{new Date(a.time).toLocaleTimeString()}</div>
              </div>
              <div style={{ fontSize: 12.5, color: MUTED, marginTop: 3 }}>{a.body}</div>
              {a.snapshotUrl && <img src={a.snapshotUrl} alt="Intrusion snapshot" style={{ marginTop: 8, maxWidth: 220, borderRadius: 6 }} />}
            </div>
          </Card>
        ))}
        {alerts.length === 0 && <Card style={{ textAlign: "center", color: MUTED }}>No active alerts.</Card>}
      </div>
    </div>
  );
}
