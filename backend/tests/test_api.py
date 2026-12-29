import os, tempfile
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/t.db"
from fastapi.testclient import TestClient
from app.main import app
from app.services import jd_parser

c = TestClient(app)
JD = "ML Engineer. Requires 3+ years of Python, FastAPI, Docker and Machine Learning. Bachelor's degree. Nice to have: Kubernetes."
R1 = b"Aarav Sharma\naarav@x.com\nML engineer with 6 years of experience using Python, FastAPI, Docker and machine learning on AWS.\nB.Tech in Computer Science"
R2 = b"Neha Singh\nneha@x.com\nFrontend developer with 2 years of experience in JavaScript, React and CSS building dashboards.\nB.Tech"


def test_health():
    assert c.get("/api/health").json()["status"] == "ok"


def test_jd_parser():
    p = jd_parser.parse_jd(JD)
    assert "Python" in p["requiredSkills"] and "Kubernetes" in p["preferredSkills"]
    assert p["minExperience"] == 3 and p["education"] == "bachelor"


def test_full_flow():
    a = c.post("/api/analyses", json={"title": "ML", "jdText": JD}).json()
    r = c.post(f"/api/analyses/{a['id']}/resumes",
               files=[("files", ("a.txt", R1)), ("files", ("b.txt", R2)), ("files", ("a.txt", R1))]).json()
    assert [x["status"] for x in r["uploadedFiles"]] == ["parsed", "parsed", "error"]
    res = c.post(f"/api/analyses/{a['id']}/run").json()
    top, last = res["candidates"][0], res["candidates"][-1]
    assert top["name"] == "Aarav Sharma" and top["score"] > last["score"]
    assert 0 <= top["score"] <= 100 and top["citations"]
    cid = top["id"]
    assert c.patch(f"/api/candidates/{cid}/status", json={"status": "shortlisted"}).json()["status"] == "shortlisted"
    assert c.get(f"/api/candidates/{cid}").json()["rank"] == 1
    assert c.get("/api/stats/platform").json()["resumesProcessed"] == 2
    assert c.delete(f"/api/analyses/{a['id']}").json()["success"]


def test_weights_sum():
    from app.config import settings
    assert abs(sum(settings.weights().values()) - 1.0) < 1e-9
