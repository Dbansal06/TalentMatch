def candidate_out(c, rank: int | None = None) -> dict:
    return {"id": c.id, "analysisId": c.analysis_id, "rank": rank, "name": c.name, "email": c.email,
            "fileName": c.file_name, "skills": c.skills or [], "yearsExperience": c.years_experience,
            "education": c.education, "summary": c.summary, "score": c.score,
            "breakdown": c.breakdown or {}, "matchedSkills": c.matched_skills or [],
            "missingSkills": c.missing_skills or [], "citations": c.citations or [],
            "status": c.status, "notes": c.notes or ""}


def analysis_out(a, with_candidates: bool = True) -> dict:
    cands = sorted(a.candidates, key=lambda c: -(c.score or 0))
    d = {"id": a.id, "title": a.title, "department": a.department, "company": a.company,
         "jdText": a.jd_text, "requiredSkills": a.required_skills or [],
         "preferredSkills": a.preferred_skills or [], "minExperience": a.min_experience,
         "education": a.education, "status": a.status, "createdAt": a.created_at.isoformat(),
         "resumeCount": len(cands),
         "avgScore": round(sum(c.score or 0 for c in cands) / len(cands), 1) if cands else 0,
         "shortlisted": sum(1 for c in cands if c.status == "shortlisted")}
    if with_candidates:
        d["candidates"] = [candidate_out(c, i + 1) for i, c in enumerate(cands)]
    return d
