# ClauseIQ — Contract Clause Extractor

Upload any PDF contract and get a structured risk summary, full clause breakdown, and redline comparison against market-standard terms — powered by Claude.

## What it produces

**Risk Summary** — 8 risk categories (liability, termination, auto-renewal, IP, indemnification, governing law, data privacy, payment terms), each scored LOW / MEDIUM / HIGH / CRITICAL with a plain-English finding and explanation of why it matters.

**Clause Breakdown** — Every significant clause extracted, with original language, plain-English translation, risk level, and a negotiation note where applicable.

**Redline Analysis** — Side-by-side comparison of your contract's language vs. market-standard terms, with deviation rating and suggested replacement language.

## Project structure

```
contract-extractor/
├── backend/
│   ├── main.py           # FastAPI app — PDF extraction + Claude streaming
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── types/contract.ts      # All TypeScript types
    │   ├── hooks/useContractAnalysis.ts   # SSE streaming hook
    │   └── components/
    │       ├── UploadZone.tsx
    │       ├── StreamingIndicator.tsx
    │       ├── AnalysisResults.tsx   # 3-tab results panel
    │       └── RiskBadge.tsx
    ├── index.html
    ├── package.json
    └── vite.config.ts
```

## Setup

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

export ANTHROPIC_API_KEY=sk-ant-...
uvicorn main:app --reload --port 8000
```

Backend runs at http://localhost:8000
API docs at http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `VITE_API_URL` | No | Backend URL (default: http://localhost:8000) |

## API endpoints

```
POST /analyze          Upload PDF → streaming SSE analysis
POST /analyze-text     Raw text → streaming SSE analysis (for testing)
GET  /health           Health check
```

### SSE stream format

```
data: {"chunk": "..."}\n\n     # partial JSON token
data: {"done": true, "full_text": "..."}\n\n   # complete response
data: {"error": "..."}\n\n     # error
```

## Deployment

### Backend (Railway / Render / Fly.io)

```bash
# Dockerfile for backend
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY main.py .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Set `ANTHROPIC_API_KEY` as an environment variable in your deployment platform.
Update CORS `allow_origins` in `main.py` to your frontend domain.

### Frontend (Vercel / Netlify)

```bash
cd frontend
npm run build
# Deploy the dist/ folder
# Set VITE_API_URL to your backend URL
```

## Limitations

- Scanned PDFs (image-only) are not supported — the PDF must contain extractable text
- Maximum file size: 20MB
- Contracts over ~80,000 characters are truncated for API limits
- Analysis takes 20-45 seconds depending on contract length

## Extending this

**Add more risk categories** — extend `RISK_CATEGORY_LABELS` in `AnalysisResults.tsx` and update the JSON schema in `SYSTEM_PROMPT`.

**Support more file types** — add a DOCX extractor using `python-docx` alongside the PyMuPDF PDF extractor.

**Export to PDF** — add a `/export` endpoint that takes the analysis JSON and generates a formatted PDF report using `reportlab` or `weasyprint`.

**Multi-contract comparison** — store analyses in SQLite and add a comparison view.
