"""Generates 10 synthetic .docx resumes + a sample JD into ./sample_data/resumes"""
from pathlib import Path
from docx import Document

OUT = Path(__file__).parent / "resumes"
OUT.mkdir(exist_ok=True)
PEOPLE = [
 ("Aarav Sharma", 6, "master", "Python, FastAPI, Docker, AWS, PostgreSQL, Machine Learning, Kubernetes", "ML Engineer at DataCorp (2019-Present)"),
 ("Priya Verma", 4, "bachelor", "Python, Django, REST APIs, SQL, Git, Docker", "Backend Developer at WebWorks (2021-Present)"),
 ("Rohan Gupta", 8, "phd", "Python, PyTorch, NLP, LLMs, MLOps, AWS, Docker", "Research Scientist at AI Labs (2017-Present)"),
 ("Neha Singh", 2, "bachelor", "JavaScript, React, HTML, CSS, Git", "Frontend Developer at PixelCo (2023-Present)"),
 ("Karan Mehta", 5, "bachelor", "Java, Spring Boot, SQL, Microservices, Kubernetes, CI/CD", "Software Engineer at FinTechX (2020-Present)"),
 ("Ananya Rao", 3, "master", "Python, scikit-learn, Pandas, NumPy, Statistics, SQL, Data Analysis", "Data Scientist at InsightHub (2022-Present)"),
 ("Vikram Joshi", 7, "bachelor", "Go, Docker, Kubernetes, Terraform, AWS, Linux, CI/CD", "DevOps Lead at CloudNine (2018-Present)"),
 ("Sneha Kapoor", 1, "bachelor", "Python, Flask, SQL, Git", "Junior Developer at StartUp (2025-Present)"),
 ("Arjun Nair", 9, "master", "Python, TensorFlow, Deep Learning, Computer Vision, AWS, Docker, Leadership", "Principal ML Engineer at VisionAI (2016-Present)"),
 ("Divya Iyer", 4, "bachelor", "Python, Machine Learning, FastAPI, Docker, Git, Agile", "ML Engineer at HealthTech (2022-Present)"),
]
DEG = {"bachelor": "B.Tech in Computer Science", "master": "M.Tech in Computer Science", "phd": "PhD in Computer Science"}
for name, yrs, edu, skills, job in PEOPLE:
    d = Document()
    d.add_heading(name, 0)
    d.add_paragraph(f"{name.split()[0].lower()}@example.com")
    d.add_paragraph(f"Software professional with {yrs} years of experience building production systems.")
    d.add_heading("Skills", 1); d.add_paragraph(skills)
    d.add_heading("Experience", 1)
    d.add_paragraph(job)
    s = [x.strip() for x in skills.split(",")]
    d.add_paragraph(f"Delivered services using {s[0]} and {s[1]} serving thousands of users.")
    d.add_heading("Education", 1)
    d.add_paragraph(DEG[edu])
    d.save(OUT / f"{name.replace(' ', '_')}.docx")
(OUT / "sample_jd.txt").write_text(
 "ML Engineer. We need 3+ years of experience with Python, FastAPI, Docker, AWS and Machine Learning. "
 "Bachelor's degree required. Nice to have: Kubernetes, MLOps, PyTorch.")
print("Generated", len(PEOPLE), "resumes in", OUT)
