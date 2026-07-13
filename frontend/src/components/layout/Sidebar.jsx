import { Lightbulb, LayoutDashboard, Package, Store, Receipt, MonitorPlay, Camera, ShieldAlert, Link2, BarChart3, LogOut } from "lucide-react";
import { BRASS, BRASS_SOFT, HAIR, CRIMSON, MUTED } from "../../styles/tokens.js";
import { useAuth } from "../../context/AuthContext.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "marketplace", label: "Marketplace", icon: Store },
  { id: "sales", label: "Sales & Orders", icon: Receipt },
  { id: "kiosk", label: "Customer Kiosk", icon: MonitorPlay },
  { id: "cctv", label: "CCTV Feeds", icon: Camera },
  { id: "alerts", label: "Alerts", icon: ShieldAlert },
  { id: "ledger", label: "Hedera Ledger", icon: Link2 },
  { id: "reports", label: "Reports", icon: BarChart3 },
];

export default function Sidebar({ tab, setTab, alertCount, syncState }) {
  const { signOut } = useAuth();
  return (
    <aside style={{ width: 232, flexShrink: 0, background: "#0E1017", borderRight: `1px solid ${HAIR}`, display: "flex", flexDirection: "column", padding: "22px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 8px 22px", borderBottom: `1px solid ${HAIR}`, marginBottom: 16 }}>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: `linear-gradient(155deg, ${BRASS}, #8a6d16)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Lightbulb size={18} color="#12141C" strokeWidth={2.4} />
        </div>
        <div>
          <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 16.5, letterSpacing: 0.2 }}>Angaza Books</div>
          <div style={{ fontSize: 10, color: MUTED, letterSpacing: 1.2, textTransform: "uppercase" }}>Ledger-backed marketplace</div>
        </div>
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = tab === n.id;
          return (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8,
              background: active ? BRASS_SOFT : "transparent", border: "none", cursor: "pointer",
              color: active ? BRASS : "#B7BAC8", fontSize: 13.2, fontWeight: active ? 600 : 500, textAlign: "left",
            }}>
              <Icon size={16} strokeWidth={2} />
              {n.label}
              {n.id === "alerts" && alertCount > 0 && (
                <span style={{ marginLeft: "auto", background: CRIMSON, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "1px 6px" }}>{alertCount}</span>
              )}
            </button>
          );
        })}
      </nav>
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8, paddingTop: 16, borderTop: `1px solid ${HAIR}` }}>
        <div style={{ fontSize: 10.5, color: MUTED, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: 6, background: syncState === "connected" ? "#3ECFC0" : BRASS }} />
          {syncState === "connected" ? "Realtime connected" : "Connecting…"}
        </div>
        <button onClick={signOut} style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", background: "transparent", color: MUTED, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
