import uuid
from datetime import datetime
from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from .database import Base


def _id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8].upper()}"


class Analysis(Base):
    __tablename__ = "analyses"
    id = Column(String, primary_key=True, default=lambda: _id("REQ"))
    title = Column(String, nullable=False)
    department = Column(String, default="")
    company = Column(String, default="")
    jd_text = Column(Text, default="")
    required_skills = Column(JSON, default=list)
    preferred_skills = Column(JSON, default=list)
    min_experience = Column(Float, default=0)
    education = Column(String, default="any")
    status = Column(String, default="draft")  # draft | ready | completed | failed
    created_at = Column(DateTime, default=datetime.utcnow)
    candidates = relationship("Candidate", back_populates="analysis", cascade="all, delete-orphan",
                              order_by="Candidate.score.desc()")


class Candidate(Base):
    __tablename__ = "candidates"
    id = Column(String, primary_key=True, default=lambda: _id("CAN"))
    analysis_id = Column(String, ForeignKey("analyses.id"), nullable=False)
    file_name = Column(String, default="")
    name = Column(String, default="Unknown")
    email = Column(String, default="")
    raw_text = Column(Text, default="")
    skills = Column(JSON, default=list)
    years_experience = Column(Float, default=0)
    education = Column(String, default="none")
    summary = Column(Text, default="")
    score = Column(Float, default=0)
    breakdown = Column(JSON, default=dict)
    matched_skills = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)
    citations = Column(JSON, default=list)
    status = Column(String, default="pending")  # pending | shortlisted | rejected
    notes = Column(Text, default="")
    analysis = relationship("Analysis", back_populates="candidates")


class Setting(Base):
    __tablename__ = "settings"
    key = Column(String, primary_key=True)
    value = Column(JSON)
