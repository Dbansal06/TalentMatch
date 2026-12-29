import io
import re
from datetime import datetime
from .jd_parser import detect_education
from .skills import _PATTERNS, find_skills

ALLOWED = {".pdf", ".docx", ".txt"}


def extract_text(filename: str, data: bytes) -> str:
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext == ".pdf":
        from pypdf import PdfReader
        return "\n".join((p.extract_text() or "") for p in PdfReader(io.BytesIO(data)).pages)
    if ext == ".docx":
        from docx import Document
        d = Document(io.BytesIO(data))
        parts = [p.text for p in d.paragraphs]
        for t in d.tables:
            for r in t.rows:
                parts.append(" ".join(c.text for c in r.cells))
        return "\n".join(parts)
    if ext == ".txt":
        return data.decode("utf-8", errors="ignore")
    raise ValueError(f"Unsupported file type: {ext or 'unknown'}")


def _years(text: str) -> float:
    explicit = [float(x) for x in re.findall(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)", text, re.I)]
    now = datetime.utcnow().year
    spans = 0.0
    for a, b in re.findall(r"\b((?:19|20)\d{2})\s*[-–]\s*((?:19|20)\d{2}|present|current|now)\b", text, re.I):
        end = now if b.isalpha() else int(b)
        if end >= int(a):
            spans += end - int(a)
    return round(max(max(explicit, default=0), spans), 1)


def _name(text: str) -> str:
    for line in text.splitlines():
        l = line.strip()
        if l and not re.search(r"@|\d|resume|curriculum", l, re.I) and 1 < len(l.split()) <= 4:
            return l.title() if l.isupper() else l
    return "Unknown Candidate"


def parse_resume(filename: str, data: bytes) -> dict:
    text = extract_text(filename, data)
    if len(text.strip()) < 30:
        raise ValueError("Could not extract readable text (scanned or empty file)")
    email = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    lines = [l.strip() for l in text.splitlines() if len(l.strip()) > 40]
    return {"name": _name(text), "email": email.group(0) if email else "", "text": text,
            "skills": find_skills(text), "years": _years(text), "education": detect_education(text),
            "summary": " ".join(lines[:2])[:400]}


def citations_for(text: str, skills: list[str], limit: int = 6) -> list[dict]:
    out, seen = [], set()
    sents = [s.strip() for s in re.split(r"(?<=[.!?\n])\s+", text) if len(s.strip()) > 20]
    for sk in skills:
        for s in sents:
            if _PATTERNS[sk].search(s) and s not in seen:
                seen.add(s)
                out.append({"skill": sk, "text": s[:240]})
                break
        if len(out) >= limit:
            break
    return out
