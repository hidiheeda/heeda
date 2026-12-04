import { createRoot } from "react-dom/client";
import "./index.css";
import Chat from "./Chat";

function App() {
  return (
    <main style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 16px)", maxWidth: 760, marginInline: "auto", paddingInline: 12, boxSizing: "border-box", fontFamily: "system-ui, sans-serif" }}>
      <h1>내비서</h1>
      <Chat />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);