import numpy as np
from ..config import settings
from .jd_parser import EDU_RANK

_model = None


def _semantic(jd: str, resumes: list[str]) -> list[float]:
    """Cosine similarity of JD vs each resume (0..1). Transformers if enabled, else TF-IDF."""
    global _model
    if settings.USE_TRANSFORMERS:
        try:
            from sentence_transformers import SentenceTransformer
            _model = _model or SentenceTransformer(settings.MODEL_NAME)
            e = _model.encode([jd] + resumes, normalize_embeddings=True)
            return [float(max(0.0, np.dot(e[0], v))) for v in e[1:]]
        except Exception:
            pass
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    m = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True).fit_transform([jd] + resumes)
    sims = cosine_similarity(m[0], m[1:])[0]
    # TF-IDF cosine is naturally low for long docs; rescale so ~0.5 raw == full match
    return [float(min(1.0, s * 2.0)) for s in sims]


def score_candidates(analysis, candidates) -> None:
    w = settings.weights()
    req, pref = analysis.required_skills or [], analysis.preferred_skills or []
    sem = _semantic(analysis.jd_text, [c.raw_text for c in candidates]) if candidates else []
    for c, s_sem in zip(candidates, sem):
        have = set(c.skills or [])
        mreq = [s for s in req if s in have]
        mpref = [s for s in pref if s in have]
        denom = len(req) + 0.5 * len(pref)
        s_skill = (len(mreq) + 0.5 * len(mpref)) / denom if denom else 0.0
        need = analysis.min_experience or 0
        s_exp = 1.0 if need <= 0 else min(1.0, (c.years_experience or 0) / need)
        need_e = EDU_RANK.get(analysis.education or "any", 0)
        s_edu = 1.0 if need_e == 0 else min(1.0, EDU_RANK.get(c.education, 0) / need_e)
        parts = {"skills": s_skill, "semantic": s_sem, "experience": s_exp, "education": s_edu}
        c.breakdown = {k: round(v * 100, 1) for k, v in parts.items()}
        c.score = round(sum(w[k] * parts[k] for k in w) * 100, 1)
        c.matched_skills = mreq + mpref
        c.missing_skills = [s for s in req if s not in have]
