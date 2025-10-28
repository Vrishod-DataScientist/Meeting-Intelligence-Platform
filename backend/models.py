from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class MeetingCreate(BaseModel):
    filename: str

class MeetingResponse(BaseModel):
    id: int
    filename: str
    transcript: Optional[str]
    summary: Optional[str]
    sentiment_score: Optional[float]
    sentiment_label: Optional[str]
    topics: Optional[str]
    action_items: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class SearchRequest(BaseModel):
    query: str
    top_k: int = 5

class SearchResult(BaseModel):
    meeting_id: int
    filename: str
    snippet: str
    score: float
