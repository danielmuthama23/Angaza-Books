import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { getSocket } from "./api/socket.js";
import GlobalStyle from "./styles/GlobalStyle.jsx";
import AuthGate from "./components/auth/AuthGate.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import IntrusionBanner from "./components/cctv/IntrusionBanner.jsx";
import AIAssistant from "./components/ai/AIAssistant.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InventoryPage from "./pages/InventoryPage.jsx";
import MarketplacePage from "./pages/MarketplacePage.jsx";
import SalesOrdersPage from "./pages/SalesOrdersPage.jsx";
import CCTVPage from "./pages/CCTVPage.jsx";
import AlertsPage from "./pages/AlertsPage.jsx";
import LedgerPage from "./pages/LedgerPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import StorefrontPage from "./pages/StorefrontPage.jsx";
import KioskView from "./components/kiosk/KioskView.jsx";
import { getAlerts } from "./api/client.js";
import { INK, TEXT } from "./styles/tokens.js";

export default function App() {
  const { user, ready } = useAuth();

  if (!ready) return null;
  if (!user) return (<><GlobalStyle /><AuthGate /></>);
  if (user.role === "customer") return (<><GlobalStyle /><StorefrontPage /></>);
  return (<><GlobalStyle /><BackOffice /></>);
}

function BackOffice() {
  const [tab, setTab] = useState("dashboard");
  const [alertCount, setAlertCount] = useState(0);
  const [syncState, setSyncState] = useState("connecting");
  const [intrusion, setIntrusion] = useState(null);

  useEffect(() => {
    getAlerts().then((a) => setAlertCount(a.length)).catch(() => {});
    const socket = getSocket();
    socket.on("connect", () => setSyncState("connected"));
    socket.on("disconnect", () => setSyncState("connecting"));
    const onAlert = () => setAlertCount((c) => c + 1);
    const onIntrusion = (event) => setIntrusion(event);
    socket.on("alerts:new", onAlert);
    socket.on("security:intrusion", onIntrusion);
    return () => {
      socket.off("alerts:new", onAlert);
      socket.off("security:intrusion", onIntrusion);
    };
  }, []);

  if (tab === "kiosk") return <KioskView onExit={() => setTab("dashboard")} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: INK, color: TEXT, fontFamily: "Inter, sans-serif" }}>
      <Sidebar tab={tab} setTab={setTab} alertCount={alertCount} syncState={syncState} />
      <main style={{ flex: 1, minWidth: 0, padding: "22px 28px 40px", overflowY: "auto", position: "relative" }}>
        {intrusion && <IntrusionBanner event={intrusion} onDismiss={() => setIntrusion(null)} onView={() => setTab("cctv")} />}
        {tab === "dashboard" && <DashboardPage />}
        {tab === "inventory" && <InventoryPage />}
        {tab === "marketplace" && <MarketplacePage />}
        {tab === "sales" && <SalesOrdersPage />}
        {tab === "cctv" && <CCTVPage />}
        {tab === "alerts" && <AlertsPage />}
        {tab === "ledger" && <LedgerPage />}
        {tab === "reports" && <ReportsPage />}
      </main>
      <AIAssistant theme="dark" />
    </div>
  );
}
