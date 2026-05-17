import { useState, useCallback } from "react";
import { AnalysisState, ContractAnalysis } from "../types/contract";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function useContractAnalysis() {
  const [state, setState] = useState<AnalysisState>({ status: "idle" });

  const analyze = useCallback(async (file: File) => {
    setState({ status: "uploading" });

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Upload failed" }));
        setState({ status: "error", message: err.detail || `Error ${response.status}` });
        return;
      }

      setState({ status: "streaming", partial: "" });

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));

            if (data.error) {
              setState({ status: "error", message: data.error });
              return;
            }

            if (data.chunk) {
              fullText += data.chunk;
              setState({ status: "streaming", partial: fullText });
            }

            if (data.done && data.full_text) {
              const cleaned = data.full_text
                .replace(/^```json\s*/i, "")
                .replace(/```\s*$/, "")
                .trim();
              const analysis: ContractAnalysis = JSON.parse(cleaned);
              setState({ status: "done", analysis });
            }
          } catch {
            // partial JSON during stream, keep going
          }
        }
      }
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Network error. Is the backend running?",
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle" });
  }, []);

  return { state, analyze, reset };
}
