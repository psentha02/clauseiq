import { useContractAnalysis } from "./hooks/useContractAnalysis";
import { UploadZone } from "./components/UploadZone";
import { StreamingIndicator } from "./components/StreamingIndicator";
import { AnalysisResults } from "./components/AnalysisResults";

export default function App() {
  const { state, analyze, reset } = useContractAnalysis();

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f9fafb",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      {/* Nav */}
      <nav style={{
        background: "white", borderBottom: "1px solid #e5e7eb",
        padding: "0 40px", height: 56,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" fill="none" stroke="white" strokeWidth="2">
              <path d="M9 1H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V5L9 1z"/>
              <path d="M9 1v4h4"/>
            </svg>
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>ClauseIQ</span>
        </div>
        <span style={{ fontSize: 12, color: "#9ca3af" }}>Contract Risk Intelligence</span>
      </nav>

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "48px 24px 80px" }}>

        {/* Idle state */}
        {state.status === "idle" && (
          <>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h1 style={{
                fontSize: 36, fontWeight: 400, color: "#111827", margin: "0 0 12px",
                fontFamily: "'DM Serif Display', serif", lineHeight: 1.2,
              }}>
                Know what you're signing
              </h1>
              <p style={{ fontSize: 16, color: "#6b7280", margin: 0 }}>
                Upload any contract. Get a structured risk summary, clause breakdown,<br />
                and redline comparison against market-standard terms — in under a minute.
              </p>
            </div>

            <UploadZone onFile={analyze} />

            {/* Feature chips */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 24 }}>
              {[
                "🔒 Liability caps",
                "⚡ Auto-renewal traps",
                "🏛️ IP ownership",
                "📋 Indemnification",
                "🌍 Governing law",
                "💳 Payment terms",
              ].map(f => (
                <span key={f} style={{
                  padding: "4px 12px", borderRadius: 20, fontSize: 12,
                  background: "white", border: "1px solid #e5e7eb", color: "#374151",
                }}>
                  {f}
                </span>
              ))}
            </div>
          </>
        )}

        {/* Uploading */}
        {state.status === "uploading" && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{
              width: 40, height: 40, border: "3px solid #e5e7eb",
              borderTop: "3px solid #6366f1", borderRadius: "50%",
              animation: "spin 1s linear infinite", margin: "0 auto 16px",
            }} />
            <p style={{ color: "#6b7280", fontSize: 14 }}>Uploading contract...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* Streaming */}
        {state.status === "streaming" && (
          <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16 }}>
            <StreamingIndicator partial={state.partial} />
          </div>
        )}

        {/* Error */}
        {state.status === "error" && (
          <div style={{
            background: "#fef2f2", border: "1px solid #fecaca",
            borderRadius: 12, padding: "24px 28px", textAlign: "center",
          }}>
            <p style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 600, color: "#991b1b" }}>
              Analysis failed
            </p>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: "#7f1d1d" }}>{state.message}</p>
            <button onClick={reset} style={{
              padding: "8px 20px", background: "#991b1b", color: "white",
              border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500,
            }}>
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {state.status === "done" && (
          <AnalysisResults analysis={state.analysis} onReset={reset} />
        )}
      </main>
    </div>
  );
}
