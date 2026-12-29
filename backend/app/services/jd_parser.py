import re
from .skills import find_skills

EDU_RANK = {"none": 0, "any": 0, "associate": 1, "bachelor": 2, "master": 3, "phd": 4}
_PREF = re.compile(r"preferred|nice to have|bonus|a plus|good to have|desirable|optional", re.I)


def detect_education(text: str) -> str:
    t = text.lower()
    if re.search(r"ph\.?d|doctorate", t): return "phd"
    if re.search(r"master|\bm\.?s\.?c?\b|m\.?tech|\bmba\b", t): return "master"
    if re.search(r"bachelor|\bb\.?s\.?c?\b|b\.?tech|\bb\.?e\b|undergraduate|degree", t): return "bachelor"
    if re.search(r"associate|diploma", t): return "associate"
    return "none"


def detect_years(text: str) -> float:
    vals = [float(m) for m in re.findall(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)", text, re.I)]
    return max(vals) if vals else 0.0


def parse_jd(text: str) -> dict:
    preferred_lines = [l for l in re.split(r"[\n.]", text) if _PREF.search(l)]
    preferred = find_skills(" ".join(preferred_lines))
    allsk = find_skills(text)
    required = [s for s in allsk if s not in preferred]
    if not required:
        required, preferred = preferred, []
    edu = detect_education(text)
    return {"requiredSkills": required, "preferredSkills": preferred,
            "minExperience": detect_years(text), "education": edu if edu != "none" else "any"}
