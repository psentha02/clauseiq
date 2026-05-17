import { useState } from "react";
import { ContractAnalysis, RiskScore } from "../types/contract";
import { RiskBadge, RiskDot, DeviationBadge } from "./RiskBadge";

const RISK_CATEGORY_LABELS: Record<string, string> = {
  liability: "Liability Cap",
  termination: "Termination",
  auto_renewal: "Auto-Renewal",
  ip_ownership: "IP Ownership",
  indemnification: "Indemnification",
  governing_law: "Governing Law",
  data_privacy: "Data Privacy",
  payment_terms: "Payment Terms",
};

const RISK_ORDER: RiskScore[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

function scoreToNum(s: RiskScore) {
  return RISK_ORDER.indexOf(s);
}

interface AnalysisResultsProps {
  analysis: ContractAnalysis;
  onReset: () => void;
}

export function AnalysisResults({ analysis, onReset }: AnalysisResultsProps) {
  const [tab, setTab] = useState<"risk" | "clauses" | "redline">("risk");
  const [expandedClause, setExpandedClause] = useState<number | null>(null);

  const overallColor: Record<RiskScore, string> = {
    LOW: "#166534", MEDIUM: "#92400e", HIGH: "#9a3412", CRITICAL: "#991b1b",
  };
  const overallBg: Record<RiskScore, string> = {
    LOW: "#dcfce7", MEDIUM: "#fef9c3", HIGH: "#ffedd5", CRITICAL: "#fee2e2",
  };

  const riskEntries = Object.entries(analysis.risk_summary)
    .sort(([, a], [, b]) => scoreToNum(a.score) - scoreToNum(b.score));

  const TAB_STYLE = (active: boolean) => ({
    padding: "10px 20px",
    fontSize: 13, fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
    border: "none",
    borderBottom: active ? "2px solid #6366f1" : "2px solid transparent",
    background: "none", cursor: "pointer",
    color: active ? "#6366f1" : "#6b7280",
    transition: "all 0.15s",
  });

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <div style={{
        background: overallBg[analysis.metadata.overall_risk_score],
        border: `1px solid ${overallBg[analysis.metadata.overall_risk_score]}`,
        borderRadius: 14, padding: "20px 24px", marginBottom: 20,
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
              {analysis.metadata.contract_type}
            </span>
            <RiskBadge score={analysis.metadata.overall_risk_score} />
          </div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: overallColor[analysis.metadata.overall_risk_score] }}>
            {analysis.metadata.risk_summary_one_liner}
          </p>
          <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
            {analysis.metadata.parties.map((p, i) => (
              <span key={i} style={{ fontSize: 12, color: "#6b7280" }}>
                {i === 0 ? "👤" : "🤝"} {p}
              </span>
            ))}
            {analysis.metadata.effective_date && (
              <span style={{ fontSize: 12, color: "#6b7280" }}>
                📅 {analysis.metadata.effective_date}
              </span>
            )}
          </div>
        </div>
        <button onClick={onReset} style={{
          padding: "6px 14px", fontSize: 12, border: "1px solid #d1d5db",
          borderRadius: 8, background: "white", cursor: "pointer", color: "#374151",
          marginLeft: 16, flexShrink: 0,
        }}>
          ← New contract
        </button>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: "1px solid #e5e7eb", marginBottom: 24, display: "flex" }}>
        <button style={TAB_STYLE(tab === "risk")} onClick={() => setTab("risk")}>
          Risk Summary
        </button>
        <button style={TAB_STYLE(tab === "clauses")} onClick={() => setTab("clauses")}>
          Clause Breakdown
          <span style={{
            marginLeft: 6, fontSize: 11, background: "#e0e7ff", color: "#4338ca",
            padding: "1px 7px", borderRadius: 10,
          }}>
            {analysis.clause_breakdown.length}
          </span>
        </button>
        <button style={TAB_STYLE(tab === "redline")} onClick={() => setTab("redline")}>
          Redline Analysis
          <span style={{
            marginLeft: 6, fontSize: 11, background: "#fce7f3", color: "#be185d",
            padding: "1px 7px", borderRadius: 10,
          }}>
            {analysis.redline_analysis.filter(r => r.deviation !== "NEUTRAL" && r.deviation !== "FAVORABLE").length} issues
          </span>
        </button>
      </div>

      {/* Risk Summary Tab */}
      {tab === "risk" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {riskEntries.map(([key, cat]) => (
            <div key={key} style={{
              background: "white", border: "1px solid #e5e7eb",
              borderRadius: 12, padding: "16px 20px",
              borderLeft: `4px solid ${
                cat.score === "CRITICAL" ? "#ef4444" :
                cat.score === "HIGH" ? "#f97316" :
                cat.score === "MEDIUM" ? "#f59e0b" : "#22c55e"
              }`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <RiskDot score={cat.score} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
                    {RISK_CATEGORY_LABELS[key] || key}
                  </span>
                  {cat.page_ref && (
                    <span style={{ fontSize: 11, color: "#9ca3af" }}>{cat.page_ref}</span>
                  )}
                </div>
                <RiskBadge score={cat.score} />
              </div>
              <p style={{ margin: "0 0 6px", fontSize: 13, color: "#374151", lineHeight: 1.6 }}>
                <strong>Finding:</strong> {cat.finding}
              </p>
              {cat.score !== "LOW" && (
                <p style={{ margin: 0, fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
                  <strong>Why it matters:</strong> {cat.risk}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Clause Breakdown Tab */}
      {tab === "clauses" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {analysis.clause_breakdown.map((clause, i) => (
            <div key={i} style={{
              background: "white", border: "1px solid #e5e7eb",
              borderRadius: 12, overflow: "hidden",
            }}>
              <button
                onClick={() => setExpandedClause(expandedClause === i ? null : i)}
                style={{
                  width: "100%", padding: "14px 20px",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: "none", border: "none", cursor: "pointer", textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <RiskDot score={clause.risk_level} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
                    {clause.clause_name}
                  </span>
                  {clause.section_ref && (
                    <span style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>
                      {clause.section_ref}
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <RiskBadge score={clause.risk_level} />
                  <span style={{ fontSize: 14, color: "#9ca3af", transform: expandedClause === i ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                    ▾
                  </span>
                </div>
              </button>

              {expandedClause === i && (
                <div style={{ padding: "0 20px 16px", borderTop: "1px solid #f3f4f6" }}>
                  <div style={{
                    background: "#f8fafc", borderRadius: 8, padding: "12px 14px",
                    margin: "12px 0", borderLeft: "3px solid #cbd5e1",
                  }}>
                    <p style={{ margin: "0 0 4px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Original language
                    </p>
                    <p style={{ margin: 0, fontSize: 13, color: "#475569", fontStyle: "italic", lineHeight: 1.6 }}>
                      "{clause.original_text}"
                    </p>
                  </div>

                  <div style={{ marginBottom: 10 }}>
                    <p style={{ margin: "0 0 4px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      What this means
                    </p>
                    <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.6 }}>
                      {clause.plain_english}
                    </p>
                  </div>

                  {clause.negotiation_note && (
                    <div style={{
                      background: "#fffbeb", borderRadius: 8, padding: "10px 14px",
                      border: "1px solid #fde68a",
                    }}>
                      <p style={{ margin: "0 0 4px", fontSize: 11, color: "#92400e", fontWeight: 600 }}>
                        ⚡ Negotiation note
                      </p>
                      <p style={{ margin: 0, fontSize: 13, color: "#78350f", lineHeight: 1.6 }}>
                        {clause.negotiation_note}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Redline Tab */}
      {tab === "redline" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {analysis.redline_analysis.map((item, i) => (
            <div key={i} style={{
              background: "white", border: "1px solid #e5e7eb",
              borderRadius: 12, padding: "16px 20px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{item.clause_name}</span>
                <DeviationBadge deviation={item.deviation} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div style={{ background: item.deviation === "FAVORABLE" ? "#f0fdf4" : "#fff5f5", borderRadius: 8, padding: "10px 12px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Your contract
                  </p>
                  <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{item.your_contract_says}</p>
                </div>
                <div style={{ background: "#f0f9ff", borderRadius: 8, padding: "10px 12px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Market standard
                  </p>
                  <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{item.market_standard_says}</p>
                </div>
              </div>

              {item.recommended_redline && (
                <div style={{
                  background: "#f0fdf4", borderRadius: 8, padding: "10px 14px",
                  border: "1px solid #bbf7d0",
                }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: "#166534", fontWeight: 600 }}>
                    ✏️ Suggested redline
                  </p>
                  <p style={{ margin: 0, fontSize: 13, color: "#166534", lineHeight: 1.5, fontStyle: "italic" }}>
                    "{item.recommended_redline}"
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
