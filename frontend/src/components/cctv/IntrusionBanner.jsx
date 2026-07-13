import { ShieldAlert, X } from "lucide-react";
import { CRIMSON } from "../../styles/tokens.js";

export default function IntrusionBanner({ event, onDismiss, onView }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#3A1414", border: `1px solid ${CRIMSON}77`, borderRadius: 10, padding: "12px 16px", marginBottom: 20 }}>
      <ShieldAlert size={20} color={CRIMSON} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13.5, color: "#FFDAD3" }}>{event?.alert?.title || "Intrusion detected"}</div>
        <div style={{ fontSize: 12, color: "#E7B8B0" }}>{event?.alert?.body || "An unrecognized person was flagged by object detection. Event recorded to the ledger."}</div>
      </div>
      <button onClick={onView} style={{ background: CRIMSON, border: "none", color: "#fff", fontSize: 12.5, fontWeight: 600, borderRadius: 7, padding: "8px 14px", cursor: "pointer" }}>View feed</button>
      <button onClick={onDismiss} style={{ background: "transparent", border: "none", color: "#E7B8B0", cursor: "pointer" }}><X size={16} /></button>
    </div>
  );
}
