from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import router
from .config import settings
from .database import Base, engine

settings.weights()  # fail fast if weights don't sum to 1.0
Base.metadata.create_all(bind=engine)

app = FastAPI(title="TalentMatch API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(router)
