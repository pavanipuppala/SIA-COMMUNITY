from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base_class import Base

class Question(Base):
    __tablename__ = "questions"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    content = Column(Text, nullable=False) # Markdown
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    board_id = Column(String, ForeignKey("discussion_boards.id"), nullable=True)
    tags = Column(String, nullable=True) # Comma separated for now
    category = Column(String, index=True, nullable=True)
    difficulty = Column(String, index=True, nullable=True)
    
    view_count = Column(Integer, default=0)
    vote_count = Column(Integer, default=0)
    status = Column(String, default="published") # draft/published
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships (to be lazy-loaded)
    # author = relationship("User")
    # answers = relationship("Answer", back_populates="question")
