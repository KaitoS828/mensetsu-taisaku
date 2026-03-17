from pydantic import BaseModel
from typing import Optional, List


class InterviewStart(BaseModel):
    mode: str = "normal"
    resume_text: Optional[str] = None
    cv_text: Optional[str] = None
    portfolio_text: Optional[str] = None
    company_info: Optional[str] = None
    job_description: Optional[str] = None
    practice_questions: Optional[str] = None
    job_type: Optional[str] = "インフラエンジニア"


class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: Optional[str] = None


class InterviewChat(BaseModel):
    session_id: str
    message: str
    history: List[ChatMessage] = []


class InterviewSession(BaseModel):
    id: str
    mode: str
    company_info: Optional[str] = None
    job_type: Optional[str] = None
    messages: List[ChatMessage] = []
    created_at: str
    status: str = "active"
    feedback: Optional[str] = None
    score: Optional[str] = None
    resume_text: Optional[str] = None
    cv_text: Optional[str] = None
    portfolio_text: Optional[str] = None


class FeedbackRequest(BaseModel):
    session_id: str
    messages: List[ChatMessage] = []
    mode: str = "normal"
    resume_text: Optional[str] = None
    cv_text: Optional[str] = None
    company_info: Optional[str] = None


class CompanyScrapeRequest(BaseModel):
    url: str
