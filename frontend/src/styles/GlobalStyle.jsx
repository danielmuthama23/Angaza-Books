import { BRASS } from "./tokens.js";

export default function GlobalStyle() {
  return (
    <style>{`
      * { box-sizing: border-box; }
      body { margin: 0; font-family: Inter, sans-serif; }
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-thumb { background: #33384A; border-radius: 8px; }
      button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${BRASS}; outline-offset: 2px; }
      button { font-family: inherit; }
    `}</style>
  );
}
