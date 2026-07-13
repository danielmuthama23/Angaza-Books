import { useState } from "react";
import { Lightbulb, Mail, Lock, User, ArrowRight, Globe, Store, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { INK, PANEL, HAIR, BRASS, BRASS_SOFT, TEXT, MUTED } from "../../styles/tokens.js";

const SPINES = ["#8B3A3A", "#3A6B8B", "#4B3A8B", "#8B6A3A", "#3A8B5C", "#8B3A6E", "#3A8B84", "#5C3A8B"];

export default function AuthGate() {
  const { doSignup, doLogin, doSocial } = useAuth();
  const [mode, setMode] = useState("signin");
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signin") await doLogin({ email, password: pw });
      else await doSignup({ name, email, password: pw, role });
    } catch (err) {
      setError(err?.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const social = async (provider) => {
    setBusy(true);
    try {
      await doSocial({ provider, role });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "Inter, sans-serif", background: INK }}>
      <div style={{
        flex: 1.1, minWidth: 0, position: "relative", overflow: "hidden",
        background: `radial-gradient(120% 140% at 15% 10%, #2a2412 0%, ${INK} 55%)`,
        display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 52px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(155deg, ${BRASS}, #8a6d16)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Lightbulb size={19} color="#12141C" strokeWidth={2.2} />
          </div>
          <span style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 19, color: TEXT }}>Angaza Books</span>
        </div>

        <div>
          <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
            {SPINES.map((c, i) => <div key={i} style={{ width: 20 + (i % 3) * 10, height: 96, borderRadius: "3px 3px 0 0", background: c, boxShadow: "3px 0 0 rgba(0,0,0,.25)" }} />)}
          </div>
          <h1 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 40, lineHeight: 1.12, color: TEXT, margin: "0 0 14px", maxWidth: 480 }}>
            Every book on the shelf, every sale on the record.
          </h1>
          <p style={{ fontSize: 14.5, color: "#B7BAC8", maxWidth: 440, lineHeight: 1.6, marginBottom: 26 }}>
            Angaza Books connects readers with sellers across the country, with every purchase written to an
            immutable ledger and a shop floor watched by AI-assisted security.
          </p>
          <div style={{ display: "flex", gap: 26 }}>
            <Stat label="Readers served" value="12,400+" />
            <Stat label="Verified sellers" value="230" />
            <Stat label="Shop rating" value="4.9 ★" />
          </div>
        </div>

        <div style={{ borderTop: "1px solid #ffffff1a", paddingTop: 18, fontSize: 12.5, color: "#8f93a5", maxWidth: 440 }}>
          "I found a first edition I'd been hunting for two years — and watched the whole sale confirm on the ledger in seconds."
          <div style={{ marginTop: 6, color: "#B7BAC8", fontWeight: 600 }}>— Wanjiru A., verified buyer</div>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 380, background: "#0E1017", display: "flex", alignItems: "center", justifyContent: "center", padding: 30 }}>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <div style={{ display: "flex", background: PANEL, borderRadius: 11, padding: 4, marginBottom: 26, border: `1px solid ${HAIR}` }}>
            {["signin", "signup"].map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: "9px 0", borderRadius: 8, border: "none", cursor: "pointer",
                background: mode === m ? BRASS : "transparent", color: mode === m ? "#1A1400" : MUTED, fontWeight: 700, fontSize: 13,
              }}>
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: TEXT, margin: "0 0 6px" }}>
            {mode === "signin" ? "Welcome back" : "Join Angaza Books"}
          </h2>
          <p style={{ fontSize: 12.5, color: MUTED, margin: "0 0 20px" }}>
            {mode === "signin" ? "Sign in to your bookshop account." : "Tell us who you are so we can set up the right view."}
          </p>

          {mode === "signup" && (
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              <RoleTile active={role === "customer"} onClick={() => setRole("customer")} icon={Store} label="I'm here to shop" />
              <RoleTile active={role === "team"} onClick={() => setRole("team")} icon={Users} label="I run the shop" />
            </div>
          )}

          <form onSubmit={submit}>
            {mode === "signup" && <Field icon={User} placeholder="Full name" value={name} onChange={setName} />}
            <Field icon={Mail} placeholder="Email address" value={email} onChange={setEmail} type="email" />
            <Field icon={Lock} placeholder="Password" value={pw} onChange={setPw} type="password" />

            {error && <div style={{ fontSize: 12, color: "#ff9c8f", marginBottom: 10 }}>{error}</div>}

            <button type="submit" disabled={busy} style={{
              width: "100%", background: BRASS, border: "none", color: "#1A1400", fontWeight: 700, fontSize: 13.5,
              borderRadius: 9, padding: "12px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4,
            }}>
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
              {!busy && <ArrowRight size={15} />}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0" }}>
            <div style={{ flex: 1, height: 1, background: HAIR }} /><span style={{ fontSize: 11, color: MUTED }}>or continue with</span><div style={{ flex: 1, height: 1, background: HAIR }} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <SocialBtn label="Google" onClick={() => social("google")} />
            <SocialBtn label="Apple" onClick={() => social("apple")} />
          </div>

          <div style={{ fontSize: 11, color: MUTED, marginTop: 22, textAlign: "center", lineHeight: 1.6 }}>
            By continuing you agree that purchase records are written to the shop's Hedera ledger for fraud-proof recordkeeping.
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 20, color: BRASS }}>{value}</div>
      <div style={{ fontSize: 11, color: "#8f93a5" }}>{label}</div>
    </div>
  );
}
function RoleTile({ active, onClick, icon: Icon, label }) {
  return (
    <button type="button" onClick={onClick} style={{
      flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "14px 8px",
      borderRadius: 10, cursor: "pointer", border: `1px solid ${active ? BRASS : HAIR}`,
      background: active ? BRASS_SOFT : "transparent", color: active ? BRASS : MUTED,
    }}>
      <Icon size={17} />
      <span style={{ fontSize: 11.5, fontWeight: 600, textAlign: "center" }}>{label}</span>
    </button>
  );
}
function Field({ icon: Icon, placeholder, value, onChange, type = "text" }) {
  return (
    <div style={{ position: "relative", marginBottom: 12 }}>
      <Icon size={15} color={MUTED} style={{ position: "absolute", left: 12, top: 12 }} />
      <input required type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", background: PANEL, border: `1px solid ${HAIR}`, borderRadius: 9, padding: "11px 12px 11px 36px", color: TEXT, fontSize: 13 }} />
    </div>
  );
}
function SocialBtn({ label, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px",
      borderRadius: 9, border: `1px solid ${HAIR}`, background: PANEL, color: TEXT, fontSize: 12.5, cursor: "pointer",
    }}>
      <Globe size={14} /> {label}
    </button>
  );
}
