from pydantic import BaseModel, ConfigDict
from typing import Optional

class ProfileBase(BaseModel):
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    bio: Optional[str] = None
    institution: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
    is_private: bool = False

class ProfileOut(ProfileBase):
    id: str
    user_id: str
    learning_rank: str
    learning_points: int
    questions_asked: int
    answers_given: int
    verified_answers: int
    model_config = ConfigDict(from_attributes=True)

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(ProfileBase):
    pass
