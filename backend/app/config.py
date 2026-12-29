from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    DATABASE_URL: str = "sqlite:///./talentmatch.db"
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    WEIGHT_SKILLS: float = 0.40
    WEIGHT_SEMANTIC: float = 0.30
    WEIGHT_EXPERIENCE: float = 0.20
    WEIGHT_EDUCATION: float = 0.10
    USE_TRANSFORMERS: bool = False
    MODEL_NAME: str = "sentence-transformers/all-MiniLM-L6-v2"

    def weights(self) -> dict[str, float]:
        w = {"skills": self.WEIGHT_SKILLS, "semantic": self.WEIGHT_SEMANTIC,
             "experience": self.WEIGHT_EXPERIENCE, "education": self.WEIGHT_EDUCATION}
        total = sum(w.values())
        if abs(total - 1.0) > 1e-6:
            raise ValueError(f"Scoring weights must sum to 1.0 (got {total})")
        return w


settings = Settings()
