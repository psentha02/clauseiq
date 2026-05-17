# ClauseIQ — Contract Clause Extractor

AI-powered contract risk analysis tool. Upload a PDF contract → get a structured risk summary, clause breakdown, and redline comparison against market-standard terms, streamed in real time via SSE.

## Project structure

```
contract_clause_extractor/
├── backend/
│   ├── main.py           # FastAPI app — PDF extraction + Claude streaming
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── types/contract.ts             # All TypeScript types
    │   ├── hooks/useContractAnalysis.ts  # SSE streaming hook
    │   └── components/
    │       ├── UploadZone.tsx
    │       ├── StreamingIndicator.tsx
    │       ├── AnalysisResults.tsx       # 3-tab results panel
    │       └── RiskBadge.tsx
    ├── package.json
    └── vite.config.ts
```

## Running locally

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173 — Backend: http://localhost:8000

## Architecture

### Backend (`backend/main.py`)
- FastAPI with a single `POST /analyze` endpoint that accepts a PDF upload
- PyMuPDF extracts text page-by-page (prefixed with `[Page N]` for page references)
- Text is truncated to 80,000 characters before sending to Claude
- Claude streams back JSON via `client.messages.stream()` — chunks are forwarded as SSE events
- Two SSE event shapes: `{"chunk": "..."}` for partial tokens, `{"done": true, "full_text": "..."}` for completion

### Frontend (`frontend/src/`)
- `useContractAnalysis.ts` hook owns all state and SSE reading logic
- Reads the SSE stream, accumulates chunks, then parses the complete JSON on `done`
- Strips markdown code fences (`\`\`\`json`) before parsing — Claude occasionally wraps output
- `AnalysisResults.tsx` renders three tabs: Risk Summary, Clause Breakdown, Redline Analysis

### Claude integration
- Model: `claude-sonnet-4-6`
- `SYSTEM_PROMPT` (~2,500 tokens) defines the JSON schema for the three output sections
- Output schema: `metadata`, `risk_summary` (8 fixed categories), `clause_breakdown[]`, `redline_analysis[]`
- Risk scores: `LOW | MEDIUM | HIGH | CRITICAL`
- Redline deviation: `FAVORABLE | NEUTRAL | UNFAVORABLE | HIGHLY_UNFAVORABLE`

## Key extension points

**Add a risk category** — add the key to `SYSTEM_PROMPT` JSON schema in `main.py` AND to `RISK_CATEGORY_LABELS` in `AnalysisResults.tsx`. Both must stay in sync.

**Add file types** — implement a new extractor alongside `extract_text_from_pdf()` in `main.py`. For DOCX use `python-docx`.

**Add PDF export** — add a `/export` endpoint using `reportlab` or `weasyprint` that accepts the analysis JSON.

**Prompt caching** — the `SYSTEM_PROMPT` is large and static; adding `cache_control` would reduce cost on repeated analyses.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude |
| `VITE_API_URL` | No | Backend URL (default: `http://localhost:8000`) |

## API endpoints

```
POST /analyze       Upload PDF → streaming SSE analysis
POST /analyze-text  Raw text → streaming SSE (testing only)
GET  /health        Health check
```

## MCP servers (project-scoped)

- **context7** — live documentation for `anthropic`, `fastapi`, `react`, `pymupdf`
- **playwright** — browser automation for testing the PDF upload + SSE streaming flow

## Hooks (project-scoped)

After any `Edit` or `Write`:
- TypeScript type-check: `tsc --noEmit` on the frontend
- Python lint: `ruff check` on the backend (requires `pip install ruff`)

## No tests yet

Neither the backend nor the frontend has a test suite. When adding tests:
- Backend: `pytest` + `httpx` (async test client for FastAPI)
- Frontend: `vitest` + `@testing-library/react`
- E2E: Playwright via the MCP server already configured
