from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import anthropic
import pymupdf
import json
import io
import os
from typing import AsyncGenerator

app = FastAPI(title="Contract Clause Extractor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are a senior commercial attorney specializing in contract risk analysis.
Your job is to extract and analyze clauses from contracts with precision and clarity.

When analyzing a contract, you will produce a structured JSON response with THREE sections:

1. RISK SUMMARY - High-level risk assessment across key risk categories
2. CLAUSE BREAKDOWN - Detailed extraction of every significant clause
3. REDLINE ANALYSIS - Comparison of clauses against market-standard terms

Return ONLY valid JSON matching this exact schema:
{
  "metadata": {
    "contract_type": "string (e.g. SaaS Agreement, NDA, Employment Agreement)",
    "parties": ["string"],
    "effective_date": "string or null",
    "overall_risk_score": "LOW | MEDIUM | HIGH | CRITICAL",
    "risk_summary_one_liner": "string"
  },
  "risk_summary": {
    "liability": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string - what the contract says",
      "risk": "string - why this matters",
      "page_ref": "string or null"
    },
    "termination": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "auto_renewal": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "ip_ownership": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "indemnification": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "governing_law": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "data_privacy": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    },
    "payment_terms": {
      "score": "LOW | MEDIUM | HIGH | CRITICAL",
      "finding": "string",
      "risk": "string",
      "page_ref": "string or null"
    }
  },
  "clause_breakdown": [
    {
      "clause_name": "string",
      "section_ref": "string or null",
      "original_text": "string - verbatim excerpt (max 300 chars)",
      "plain_english": "string - what this actually means",
      "risk_level": "LOW | MEDIUM | HIGH | CRITICAL",
      "negotiation_note": "string - what to push back on, or null if standard"
    }
  ],
  "redline_analysis": [
    {
      "clause_name": "string",
      "your_contract_says": "string",
      "market_standard_says": "string",
      "deviation": "FAVORABLE | NEUTRAL | UNFAVORABLE | HIGHLY_UNFAVORABLE",
      "recommended_redline": "string - suggested replacement language, or null if acceptable"
    }
  ]
}

Be thorough. Flag everything unusual. If a clause is missing that should be present (e.g. no limitation of liability clause), flag it as CRITICAL with a note that it's absent."""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract text from PDF using PyMuPDF."""
    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        text_parts = []
        for page_num, page in enumerate(doc, 1):
            text = page.get_text()
            if text.strip():
                text_parts.append(f"[Page {page_num}]\n{text}")
        doc.close()
        full_text = "\n\n".join(text_parts)
        if not full_text.strip():
            raise ValueError("No text could be extracted from this PDF.")
        return full_text
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"PDF extraction failed: {str(e)}")


async def stream_analysis(contract_text: str) -> AsyncGenerator[str, None]:
    """Stream the contract analysis from Claude."""
    user_message = f"""Please analyze this contract thoroughly and return the structured JSON analysis.

CONTRACT TEXT:
{contract_text[:80000]}

Remember: Return ONLY valid JSON matching the schema exactly. No markdown, no explanation outside the JSON."""

    try:
        with client.messages.stream(
            model="claude-sonnet-4-6",
            max_tokens=8000,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_message}],
        ) as stream:
            buffer = ""
            for text in stream.text_stream:
                buffer += text
                yield f"data: {json.dumps({'chunk': text})}\n\n"

            yield f"data: {json.dumps({'done': True, 'full_text': buffer})}\n\n"

    except anthropic.APIError as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'error': f'Unexpected error: {str(e)}'})}\n\n"


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/analyze")
async def analyze_contract(file: UploadFile = File(...)):
    """Upload a PDF contract and receive streaming analysis."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    max_size = 20 * 1024 * 1024  # 20MB
    pdf_bytes = await file.read()
    if len(pdf_bytes) > max_size:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 20MB.")

    contract_text = extract_text_from_pdf(pdf_bytes)

    if len(contract_text) < 100:
        raise HTTPException(
            status_code=422,
            detail="Contract text too short. Ensure the PDF contains extractable text (not a scanned image)."
        )

    return StreamingResponse(
        stream_analysis(contract_text),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )


@app.post("/analyze-text")
async def analyze_contract_text(payload: dict):
    """Analyze contract from raw text (for testing)."""
    text = payload.get("text", "")
    if len(text) < 100:
        raise HTTPException(status_code=400, detail="Contract text too short.")

    return StreamingResponse(
        stream_analysis(text),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )
