from pydantic import BaseModel


class Message(BaseModel):
    role: str      # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: list[Message]

class MatchRequest(BaseModel):
    job_description: str


class MatchResult(BaseModel):
    fit_score: int          # 0-100
    verdict: str            # Strong fit / Moderate fit / Weak fit
    strengths: list[str]
    missing_skills: list[str]
    recommendation: str