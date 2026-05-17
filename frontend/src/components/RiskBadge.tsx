import { RiskScore, DeviationScore } from "../types/contract";

const RISK_COLORS: Record<RiskScore, { bg: string; text: string }> = {
  LOW: { bg: "#dcfce7", text: "#166534" },
  MEDIUM: { bg: "#fef9c3", text: "#92400e" },
  HIGH: { bg: "#ffedd5", text: "#9a3412" },
  CRITICAL: { bg: "#fee2e2", text: "#991b1b" },
};

const RISK_DOT_COLORS: Record<RiskScore, string> = {
  LOW: "#22c55e",
  MEDIUM: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

const DEVIATION_COLORS: Record<DeviationScore, { bg: string; text: string }> = {
  FAVORABLE: { bg: "#dcfce7", text: "#166534" },
  NEUTRAL: { bg: "#f3f4f6", text: "#374151" },
  UNFAVORABLE: { bg: "#ffedd5", text: "#9a3412" },
  HIGHLY_UNFAVORABLE: { bg: "#fee2e2", text: "#991b1b" },
};

export function RiskBadge({ score }: { score: RiskScore }) {
  const { bg, text } = RISK_COLORS[score];
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
      background: bg, color: text, textTransform: "uppercase", letterSpacing: "0.05em",
    }}>
      {score}
    </span>
  );
}

export function RiskDot({ score }: { score: RiskScore }) {
  return (
    <span style={{
      width: 8, height: 8, borderRadius: "50%",
      background: RISK_DOT_COLORS[score],
      display: "inline-block", flexShrink: 0,
    }} />
  );
}

export function DeviationBadge({ deviation }: { deviation: DeviationScore }) {
  const { bg, text } = DEVIATION_COLORS[deviation];
  return (
    <span style={{
      padding: "2px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
      background: bg, color: text, textTransform: "uppercase", letterSpacing: "0.04em",
    }}>
      {deviation.replace(/_/g, " ")}
    </span>
  );
}
