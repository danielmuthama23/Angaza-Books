import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { askAI } from "../../api/client.js";
import { PANEL, HAIR, BRASS, TEAL, MUTED, PARCH_2, PARCH_INK } from "../../styles/tokens.js";

export default function AIAssistant({ theme = "dark" }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([
    { id: "w", role: "ai", text: "Hi! I'm the Angaza AI assistant. Ask me for recommendations, stock checks, or anything about the catalogue — I search the live shop data before answering.", sources: [] },
  ]);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);

  const dark = theme === "dark";
  const bg = dark ? PANEL : "#fffdf8";
  const border = dark ? HAIR : PARCH_2;
  const fg = dark ? "#E9E5D8" : PARCH_INK;
  const subtle = dark ? MUTED : "#8a7c52";
  const inputBg = dark ? "#0E1017" : "#fff";

  const send = async (q) => {
    const query = (q ?? input).trim();
    if (!query) return;
    setMsgs((m) => [...m, { id: crypto.randomUUID(), role: "user", text: query }]);
    setInput("");
    try {
      const { answer, sources } = await askAI(query);
      setMsgs((m) => [...m, { id: crypto.randomUUID(), role: "ai", text: answer, sources }]);
    } catch {
      setMsgs((m) => [...m, { id: crypto.randomUUID(), role: "ai", text: "Sorry, I couldn't reach the catalogue service just now.", sources: [] }]);
    }
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} style={{
        position: "fixed", bottom: 24, right: 24, width: 54, height: 54, borderRadius: 30,
        background: `linear-gradient(155deg, ${BRASS}, #8a6d16)`, border: "none", cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,.35)", zIndex: 60,
      }}>
        {open ? <X size={22} color="#1A1400" /> : <Sparkles size={22} color="#1A1400" />}
      </button>

      {open && (
        <div style={{
          position: "fixed", bottom: 90, right: 24, width: 340, maxHeight: 480, display: "flex", flexDirection: "column",
          background: bg, border: `1px solid ${border}`, borderRadius: 14, boxShadow: "0 16px 40px rgba(0,0,0,.4)", zIndex: 60, overflow: "hidden",
        }}>
          <div style={{ padding: "13px 16px", borderBottom: `1px solid ${border}`, display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={15} color={BRASS} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: fg }}>Angaza AI Assistant</div>
              <div style={{ fontSize: 10, color: subtle }}>RAG over the live catalogue (server-side)</div>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {msgs.map((m) => (
              <div key={m.id} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
                <div style={{ fontSize: 12.5, lineHeight: 1.5, padding: "9px 12px", borderRadius: 10, background: m.role === "user" ? BRASS : dark ? "#0E1017" : "#f3ecd9", color: m.role === "user" ? "#1A1400" : fg }}>
                  {m.text}
                </div>
                {m.sources?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
                    {m.sources.map((s) => (
                      <span key={s.id} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, background: `${TEAL}18`, color: TEAL, border: `1px solid ${TEAL}44` }}>📖 {s.title}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div style={{ display: "flex", gap: 6, padding: 10, flexWrap: "wrap", borderTop: `1px solid ${border}` }}>
            {["Recommend a sci-fi book", "What's trending?", "Any low-stock rare finds?"].map((s) => (
              <button key={s} onClick={() => send(s)} style={{ fontSize: 10.5, padding: "5px 9px", borderRadius: 20, border: `1px solid ${border}`, background: "transparent", color: subtle, cursor: "pointer" }}>{s}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, padding: 12, borderTop: `1px solid ${border}` }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about a book, author, or genre…"
              style={{ flex: 1, background: inputBg, border: `1px solid ${border}`, borderRadius: 8, padding: "9px 11px", fontSize: 12.5, color: fg }} />
            <button onClick={() => send()} style={{ width: 34, height: 34, borderRadius: 8, background: BRASS, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Send size={14} color="#1A1400" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
