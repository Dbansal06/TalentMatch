from datetime import datetime
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..config import settings
from ..database import get_db
from ..models import Analysis, Candidate, Setting
from ..serialize import analysis_out, candidate_out
from ..services import jd_parser, resume_parser, scoring

router = APIRouter(prefix="/api")
MAX_BYTES = 10 * 1024 * 1024


class AnalysisIn(BaseModel):
    title: str
    department: str = ""
    company: str = ""
    jdText: str
    requiredSkills: list[str] | None = None
    preferredSkills: list[str] | None = None
    minExperience: float | None = None
    education: str | None = None


class ParseIn(BaseModel):
    text: str


class StatusIn(BaseModel):
    status: str | None = None
    notes: str | None = None


DEFAULT_PREFS = {"matchThreshold": 70, "blindScreening": True, "emailNotifications": False}


def _get(db: Session, aid: str) -> Analysis:
    a = db.get(Analysis, aid)
    if not a:
        raise HTTPException(404, "Analysis not found")
    return a


@router.get("/health")
def health():
    return {"status": "ok", "version": "1.0.0", "timestamp": datetime.utcnow().isoformat(),
            "semanticEngine": "sentence-transformers" if settings.USE_TRANSFORMERS else "tfidf"}


@router.post("/jd/parse")
def parse_jd(body: ParseIn):
    return jd_parser.parse_jd(body.text)


@router.post("/jd/extract-file")
async def extract_jd_file(file: UploadFile = File(...)):
    try:
        text = resume_parser.extract_text(file.filename or "jd.txt", await file.read())
    except Exception as e:
        raise HTTPException(422, str(e))
    return {"text": text}


@router.get("/analyses")
def list_analyses(db: Session = Depends(get_db)):
    rows = db.query(Analysis).order_by(Analysis.created_at.desc()).all()
    return [analysis_out(a, with_candidates=False) for a in rows]


@router.post("/analyses", status_code=201)
def create_analysis(body: AnalysisIn, db: Session = Depends(get_db)):
    if len(body.jdText.strip()) < 20:
        raise HTTPException(422, "Job description is too short")
    p = jd_parser.parse_jd(body.jdText)
    a = Analysis(title=body.title, department=body.department, company=body.company, jd_text=body.jdText,
                 required_skills=body.requiredSkills if body.requiredSkills is not None else p["requiredSkills"],
                 preferred_skills=body.preferredSkills if body.preferredSkills is not None else p["preferredSkills"],
                 min_experience=body.minExperience if body.minExperience is not None else p["minExperience"],
                 education=body.education or p["education"], status="draft")
    db.add(a); db.commit(); db.refresh(a)
    return analysis_out(a)


@router.get("/analyses/{aid}")
@router.get("/analyses/{aid}/results")
def get_analysis(aid: str, db: Session = Depends(get_db)):
    return analysis_out(_get(db, aid))


@router.delete("/analyses/{aid}")
def delete_analysis(aid: str, db: Session = Depends(get_db)):
    db.delete(_get(db, aid)); db.commit()
    return {"success": True, "id": aid}


@router.post("/analyses/{aid}/resumes")
@router.post("/analyses/{aid}/upload-resumes")
async def upload_resumes(aid: str, files: list[UploadFile] = File(...), db: Session = Depends(get_db)):
    a = _get(db, aid)
    existing = {c.file_name for c in a.candidates}
    results = []
    for f in files:
        data = await f.read()
        name = f.filename or "resume"
        try:
            if name in existing:
                raise ValueError("Duplicate file")
            if len(data) > MAX_BYTES:
                raise ValueError("File exceeds 10 MB")
            p = resume_parser.parse_resume(name, data)
            db.add(Candidate(analysis_id=a.id, file_name=name, name=p["name"], email=p["email"],
                             raw_text=p["text"], skills=p["skills"], years_experience=p["years"],
                             education=p["education"], summary=p["summary"]))
            existing.add(name)
            results.append({"fileName": name, "status": "parsed", "name": p["name"]})
        except Exception as e:  # a bad file must not fail the whole batch
            results.append({"fileName": name, "status": "error", "error": str(e)})
    a.status = "ready"
    db.commit()
    return {"uploadedFiles": results}


@router.post("/analyses/{aid}/run")
def run_analysis(aid: str, db: Session = Depends(get_db)):
    a = _get(db, aid)
    if not a.candidates:
        raise HTTPException(400, "Upload at least one resume before running")
    scoring.score_candidates(a, a.candidates)
    for c in a.candidates:
        c.citations = resume_parser.citations_for(c.raw_text, c.matched_skills)
    a.status = "completed"
    db.commit(); db.refresh(a)
    return analysis_out(a)


@router.get("/candidates/{cid}")
def get_candidate(cid: str, db: Session = Depends(get_db)):
    c = db.get(Candidate, cid)
    if not c:
        raise HTTPException(404, "Candidate not found")
    ranked = sorted(c.analysis.candidates, key=lambda x: -(x.score or 0))
    return candidate_out(c, ranked.index(c) + 1)


@router.patch("/candidates/{cid}/status")
def update_candidate(cid: str, body: StatusIn, db: Session = Depends(get_db)):
    c = db.get(Candidate, cid)
    if not c:
        raise HTTPException(404, "Candidate not found")
    if body.status is not None:
        if body.status not in {"pending", "shortlisted", "rejected"}:
            raise HTTPException(422, "Invalid status")
        c.status = body.status
    if body.notes is not None:
        c.notes = body.notes
    db.commit()
    return candidate_out(c)


@router.get("/stats/platform")
def stats(db: Session = Depends(get_db)):
    cands = db.query(Candidate).all()
    scored = [c.score for c in cands if c.score]
    return {"totalAnalyses": db.query(Analysis).count(), "resumesProcessed": len(cands),
            "avgMatchScore": round(sum(scored) / len(scored), 1) if scored else 0,
            "shortlisted": sum(1 for c in cands if c.status == "shortlisted")}


@router.get("/settings")
def get_settings(db: Session = Depends(get_db)):
    row = db.get(Setting, "prefs")
    return {**DEFAULT_PREFS, **(row.value if row else {})}


@router.put("/settings")
def put_settings(body: dict, db: Session = Depends(get_db)):
    prefs = {k: body[k] for k in DEFAULT_PREFS if k in body}
    row = db.get(Setting, "prefs")
    if row:
        row.value = {**row.value, **prefs}
    else:
        db.add(Setting(key="prefs", value=prefs))
    db.commit()
    return get_settings(db)
