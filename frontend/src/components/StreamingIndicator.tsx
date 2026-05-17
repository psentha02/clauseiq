interface StreamingIndicatorProps {
  partial: string;
}

export function StreamingIndicator({ partial }: StreamingIndicatorProps) {
  const progress = Math.min((partial.length / 8000) * 100, 90);

  return (
    <div style={{ padding: "40px 32px", textAlign: "center" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{
          width: 44, height: 44,
          border: "3px solid #e5e7eb",
          borderTop: "3px solid #6366f1",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          margin: "0 auto 16px",
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 600, color: "#111827" }}>
          Analyzing contract...
        </p>
        <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
          Claude is reviewing clauses, risk factors, and market standards
        </p>
      </div>

      <div style={{
        background: "#f3f4f6", borderRadius: 6, height: 6, overflow: "hidden", marginBottom: 12,
      }}>
        <div style={{
          height: "100%", borderRadius: 6,
          background: "#6366f1",
          width: `${progress}%`,
          transition: "width 0.3s ease",
        }} />
      </div>

      {partial && (
        <div style={{
          textAlign: "left", background: "#f8fafc",
          borderRadius: 8, padding: "12px 14px",
          fontFamily: "monospace", fontSize: 11,
          color: "#94a3b8", maxHeight: 80, overflow: "hidden",
          position: "relative",
        }}>
          {partial.slice(-200)}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0, height: 30,
            background: "linear-gradient(transparent, #f8fafc)",
          }} />
        </div>
      )}
    </div>
  );
}
