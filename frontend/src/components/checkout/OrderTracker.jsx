import { Check } from "lucide-react";
import { ORDER_STAGES } from "../../styles/tokens.js";

export default function OrderTracker({ status }) {
  const idx = ORDER_STAGES.indexOf(status);
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {ORDER_STAGES.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center", flex: i === ORDER_STAGES.length - 1 ? "none" : 1 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{ width: 18, height: 18, borderRadius: 18, background: i <= idx ? "#3a8b5c" : "#e7dab8", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i <= idx && <Check size={11} color="#fff" />}
            </div>
            <span style={{ fontSize: 9, color: i <= idx ? "#33603a" : "#a89a6b", whiteSpace: "nowrap" }}>{s}</span>
          </div>
          {i !== ORDER_STAGES.length - 1 && <div style={{ flex: 1, height: 2, background: i < idx ? "#3a8b5c" : "#e7dab8", margin: "0 4px 14px" }} />}
        </div>
      ))}
    </div>
  );
}
