from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Article(BaseModel):
    id: str
    title: str
    summary: str
    source: str
    url: str
    image_url: Optional[str] = None
    published_at: datetime
    matched_keywords: List[str] = Field(default_factory=list)
    confidence_score: float = 0.0

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
