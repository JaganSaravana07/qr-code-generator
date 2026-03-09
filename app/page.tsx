"use client";

import { useState, useRef, useCallback } from "react";

const COLORS = [
  { fg: "#0f172a", bg: "#ffffff", label: "Classic" },
  { fg: "#1d4ed8", bg: "#dbeafe", label: "Blueprint" },
  { fg: "#16a34a", bg: "#dcfce7", label: "Forest" },
  { fg: "#dc2626", bg: "#fee2e2", label: "Ruby" },
  { fg: "#7c3aed", bg: "#ede9fe", label: "Violet" },
  { fg: "#f8fafc", bg: "#0f172a", label: "Night" },
];

type VCard = { name: string; phone: string; email: string; org: string };

export default function Home() {
  const [mode, setMode] = useState("URL");
  const [input, setInput] = useState("");
  const [size, setSize] = useState(256);
  const [colorIdx, setColorIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [vc, setVc] = useState<VCard>({ name: "", phone: "", email: "", org: "" });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getContent = useCallback(() => {
    if (mode === "vCard") return `BEGIN:VCARD\nVERSION:3.0\nFN:${vc.name}\nTEL:${vc.phone}\nEMAIL:${vc.email}\nORG:${vc.org}\nEND:VCARD`;
    return input;
  }, [mode, input, vc]);

  const generate = useCallback(async () => {
    const content = getContent();
    if (!content.trim()) { setReady(false); return; }
    const QRCode = (await import("qrcode")).default;
    const canvas = canvasRef.current;
    if (!canvas) return;
    await QRCode.toCanvas(canvas, content, {
      width: size,
      color: { dark: COLORS[colorIdx].fg, light: COLORS[colorIdx].bg },
      errorCorrectionLevel: "H",
      margin: 2,
    });
    setReady(true);
  }, [getContent, size, colorIdx]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.download = `qr-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const scheme = COLORS[colorIdx];
  const inp: React.CSSProperties = { width: "100%", background: "#141420", border: "1px solid #1e2030", borderRadius: 6, padding: "10px 12px", color: "#f8fafc", fontFamily: "inherit", fontSize: 13, outline: "none", boxSizing: "border-box" };
  const lbl: React.CSSProperties = { display: "block", fontSize: 9, letterSpacing: 3, color: "#64748b", marginBottom: 7, textTransform: "uppercase" };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: 860 }}>

        <div style={{ marginBottom: 36, borderLeft: "3px solid #e5ff00", paddingLeft: 16 }}>
          <span style={{ ...lbl, color: "#e5ff00" }}>QR Code Generator</span>
          <div style={{ fontSize: 28, fontWeight: "bold", color: "#f8fafc" }}>Encode. Download. Done.</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>

          {/* Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Mode */}
            <div>
              <span style={lbl}>Mode</span>
              <div style={{ display: "flex", gap: 4, background: "#141420", borderRadius: 8, padding: 4 }}>
                {["URL", "Text", "vCard"].map((m) => (
                  <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: 9, borderRadius: 6, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 11, fontWeight: 700, letterSpacing: 1, background: mode === m ? "#e5ff00" : "transparent", color: mode === m ? "#0a0a0f" : "#64748b", transition: "all .15s" }}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            {mode === "vCard" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {([ ["name", "Full Name"], ["phone", "Phone"], ["email", "Email"], ["org", "Company"] ] as [keyof VCard, string][]).map(([k, l]) => (
                  <div key={k}>
                    <span style={lbl}>{l}</span>
                    <input value={vc[k]} onChange={(e) => setVc((p) => ({ ...p, [k]: e.target.value }))} placeholder={l} style={inp} />
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <span style={lbl}>{mode === "URL" ? "URL" : "Text"}</span>
                <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "URL" ? "https://example.com" : "Type your text..."} rows={5} style={{ ...inp, resize: "none" }} />
              </div>
            )}

            {/* Size */}
            <div>
              <span style={lbl}>Output Size</span>
              <div style={{ display: "flex", gap: 4 }}>
                {[128, 256, 512].map((s) => (
                  <button key={s} onClick={() => setSize(s)} style={{ flex: 1, padding: 9, borderRadius: 6, border: `1px solid ${size === s ? "#e5ff00" : "#1e2030"}`, cursor: "pointer", fontSize: 11, fontFamily: "inherit", background: size === s ? "rgba(229,255,0,.08)" : "#141420", color: size === s ? "#e5ff00" : "#475569", fontWeight: 600, transition: "all .15s" }}>
                    {s}px
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <span style={lbl}>Color Scheme</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {COLORS.map((c, i) => (
                  <button key={i} onClick={() => setColorIdx(i)} style={{ padding: "9px 4px", borderRadius: 6, border: `1.5px solid ${colorIdx === i ? "#e5ff00" : "#1e2030"}`, cursor: "pointer", background: c.bg, color: c.fg, fontSize: 10, fontFamily: "inherit", fontWeight: 700, transition: "all .15s" }}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={generate} style={{ padding: 15, background: "#e5ff00", color: "#0a0a0f", border: "none", borderRadius: 8, fontSize: 12, fontFamily: "inherit", fontWeight: 800, letterSpacing: 3, cursor: "pointer", textTransform: "uppercase" }}>
              Generate QR
            </button>
          </div>

          {/* Preview */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#141420", borderRadius: 12, border: "1px solid #1e2030", padding: 28, minHeight: 460, position: "relative" }}>
            {!ready && (
              <div style={{ textAlign: "center", position: "absolute", pointerEvents: "none" }}>
                <div style={{ fontSize: 80, opacity: .06, lineHeight: 1 }}>▦</div>
                <span style={{ ...lbl, marginTop: 14, display: "block" }}>Awaiting Input</span>
              </div>
            )}
            <div style={{ background: scheme.bg, padding: ready ? 16 : 0, borderRadius: 8, display: "inline-block", marginBottom: ready ? 24 : 0, visibility: ready ? "visible" : "hidden", boxShadow: ready ? "0 4px 32px rgba(0,0,0,0.4)" : "none" }}>
              <canvas ref={canvasRef} style={{ display: "block" }} />
            </div>
            {ready && (
              <button
                onClick={download}
                onMouseOver={(e) => { e.currentTarget.style.background = "#e5ff00"; e.currentTarget.style.color = "#0a0a0f"; }}
                onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#e5ff00"; }}
                style={{ width: "100%", padding: 14, background: "transparent", border: "1.5px solid #e5ff00", color: "#e5ff00", borderRadius: 8, fontFamily: "inherit", fontSize: 11, fontWeight: 800, letterSpacing: 3, cursor: "pointer", textTransform: "uppercase", transition: "all .15s" }}>
                ↓ Download PNG
              </button>
            )}
          </div>
        </div>

        <div style={{ marginTop: 28, textAlign: "center", fontSize: 10, letterSpacing: 2, color: "#1e2030" }}>
          BUILT WITH CLAUDE
        </div>
      </div>
    </div>
  );
}
