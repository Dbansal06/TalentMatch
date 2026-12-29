# TalentMatch — AI-Based Resume Matching & Candidate Ranking

Full-stack app: React + Vite + TypeScript + Tailwind frontend, FastAPI + SQLAlchemy + SQLite backend.

## Quick start (Windows / macOS / Linux)

### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python sample_data/generate_sample_resumes.py   # optional: 10 sample resumes + JD
python -m uvicorn app.main:app --reload --port 8000
```
Health check: http://localhost:8000/api/health  ·  API docs: http://localhost:8000/docs

### 2. Frontend (new terminal, project root)
```bash
npm install
npm run dev        # http://localhost:5173
```
Set `VITE_API_URL` in `.env` if the backend is not on `http://localhost:8000/api`.

### 3. Try it
New Analysis → paste `backend/sample_data/resumes/sample_jd.txt` → Upload the `.docx` files from
`backend/sample_data/resumes/` → Run AI Matching → view rankings, details, compare, export CSV.

## Scoring
`Final = Skills×0.40 + Semantic×0.30 + Experience×0.20 + Education×0.10` (0–100)

| Component | How it is computed |
|---|---|
| Skills | matched required skills (+0.5 weight for preferred) ÷ (required + 0.5×preferred) |
| Semantic | cosine similarity JD↔resume. Default TF-IDF (rescaled ×2, capped at 1). Optional sentence-transformers all-MiniLM-L6-v2 |
| Experience | min(1, candidate years ÷ required years) — years from "N years" phrases or date ranges |
| Education | min(1, candidate level ÷ required level) (associate < bachelor < master < PhD) |

Weights live in `backend/.env` (`WEIGHT_*`) and **must sum to 1.0** — the server refuses to start otherwise.
Tiers: ≥90 Excellent · 70–89 Strong · 50–69 Moderate · <50 Weak.

### Optional: transformer embeddings
```bash
pip install sentence-transformers      # ~90 MB model download on first run
# backend/.env:  USE_TRANSFORMERS=true
```
## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | health |
| POST | /api/jd/parse · /api/jd/extract-file | skill extraction · JD text from file |
| GET/POST | /api/analyses | list / create |
| GET/DELETE | /api/analyses/{id} (+ /results alias) | get / delete |
| POST | /api/analyses/{id}/resumes (alias /upload-resumes) | multipart `files` |
| POST | /api/analyses/{id}/run | score + rank |
| GET | /api/candidates/{id} | candidate detail |
| PATCH | /api/candidates/{id}/status | `{status?, notes?}` |
| GET | /api/stats/platform | KPIs |
| GET/PUT | /api/settings | recruiter preferences |

## Tests
```bash
cd backend && python -m pytest tests -v
```
## Notes & limitations
- Skill/NER extraction uses a built-in taxonomy (`backend/app/services/skills.py`) — extend it for your domain.
- Scanned (image-only) PDFs are rejected; OCR is not included.
- Matching runs synchronously inside the request (fine for tens of resumes).
- The "blind screening" setting is stored; scoring never uses name/email regardless.
- Stitch design reference files are not part of this build (the original zip contained only design references).
