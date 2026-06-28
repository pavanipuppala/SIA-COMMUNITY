from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class QuestionBase(BaseModel):
    title: str
    content: str
    board_id: Optional[str] = None
    tags: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    status: str = 'published'

class QuestionCreate(QuestionBase):
    pass

class QuestionRead(QuestionBase):
    id: str
    author_id: str
    view_count: int
    vote_count: int
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class QuestionUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    status: Optional[str] = None
