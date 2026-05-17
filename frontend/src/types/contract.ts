export type RiskScore = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type DeviationScore = "FAVORABLE" | "NEUTRAL" | "UNFAVORABLE" | "HIGHLY_UNFAVORABLE";

export interface RiskCategory {
  score: RiskScore;
  finding: string;
  risk: string;
  page_ref: string | null;
}

export interface Clause {
  clause_name: string;
  section_ref: string | null;
  original_text: string;
  plain_english: string;
  risk_level: RiskScore;
  negotiation_note: string | null;
}

export interface RedlineItem {
  clause_name: string;
  your_contract_says: string;
  market_standard_says: string;
  deviation: DeviationScore;
  recommended_redline: string | null;
}

export interface ContractAnalysis {
  metadata: {
    contract_type: string;
    parties: string[];
    effective_date: string | null;
    overall_risk_score: RiskScore;
    risk_summary_one_liner: string;
  };
  risk_summary: Record<string, RiskCategory>;
  clause_breakdown: Clause[];
  redline_analysis: RedlineItem[];
}

export type AnalysisState =
  | { status: "idle" }
  | { status: "uploading" }
  | { status: "streaming"; partial: string }
  | { status: "error"; message: string }
  | { status: "done"; analysis: ContractAnalysis };
