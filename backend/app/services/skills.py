import re

# canonical skill -> aliases (all lowercase)
SKILLS: dict[str, list[str]] = {
    "Python": ["python"], "Java": ["java"], "JavaScript": ["javascript", "js", "node.js", "nodejs"],
    "TypeScript": ["typescript"], "C++": ["c++"], "C#": ["c#"], "Go": ["golang", "go lang"],
    "Rust": ["rust"], "SQL": ["sql", "postgresql", "mysql", "postgres", "sqlite"],
    "NoSQL": ["nosql", "mongodb", "cassandra", "dynamodb"], "Redis": ["redis"],
    "React": ["react", "react.js", "reactjs"], "Angular": ["angular"], "Vue": ["vue", "vue.js"],
    "HTML": ["html", "html5"], "CSS": ["css", "css3", "tailwind"],
    "FastAPI": ["fastapi"], "Django": ["django"], "Flask": ["flask"], "Spring": ["spring boot", "spring"],
    "REST APIs": ["rest", "restful", "rest api", "rest apis"], "GraphQL": ["graphql"],
    "Docker": ["docker"], "Kubernetes": ["kubernetes", "k8s"], "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"], "GCP": ["gcp", "google cloud"], "Terraform": ["terraform"],
    "CI/CD": ["ci/cd", "jenkins", "github actions", "gitlab ci"], "Git": ["git", "github", "gitlab"],
    "Linux": ["linux", "bash"], "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning", "neural networks"], "NLP": ["nlp", "natural language processing"],
    "Computer Vision": ["computer vision", "opencv"], "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow", "keras"], "scikit-learn": ["scikit-learn", "sklearn"],
    "Pandas": ["pandas"], "NumPy": ["numpy"], "Data Analysis": ["data analysis", "data analytics"],
    "Data Engineering": ["data engineering", "etl", "airflow", "spark", "kafka"],
    "MLOps": ["mlops", "mlflow"], "LLMs": ["llm", "llms", "large language models", "langchain", "rag"],
    "Statistics": ["statistics", "statistical"], "Agile": ["agile", "scrum"],
    "Microservices": ["microservices"], "System Design": ["system design", "distributed systems"],
    "Testing": ["pytest", "unit testing", "jest", "test automation"],
    "Communication": ["communication"], "Leadership": ["leadership", "team lead", "mentoring"],
    "Project Management": ["project management", "jira"],
}

_PATTERNS = {
    canon: re.compile(r"(?<![A-Za-z0-9+#])(" + "|".join(re.escape(a) for a in sorted(set(al + [canon.lower()]), key=len, reverse=True)) + r")(?![A-Za-z0-9+#])", re.I)
    for canon, al in SKILLS.items()
}


def find_skills(text: str) -> list[str]:
    return [c for c, p in _PATTERNS.items() if p.search(text)]
