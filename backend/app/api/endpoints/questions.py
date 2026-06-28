from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import uuid

from app.api.dependencies import get_current_user, get_db
from app.schemas.question import QuestionRead, QuestionCreate, QuestionUpdate
from app.models.question import Question
from app.models.user import User

router = APIRouter()

@router.get("", response_model=List[QuestionRead])
async def get_questions(
    db: AsyncSession = Depends(get_db),
    skip: int = 0, limit: int = 100,
    board_id: str = None
):
    query = select(Question)
    if board_id:
        query = query.filter(Question.board_id == board_id)
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    questions = result.scalars().all()
    return questions

@router.post("", response_model=QuestionRead)
async def create_question(
    question_in: QuestionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_question = Question(
        id=str(uuid.uuid4()),
        title=question_in.title,
        content=question_in.content,
        board_id=question_in.board_id,
        tags=question_in.tags,
        category=question_in.category,
        difficulty=question_in.difficulty,
        status=question_in.status,
        author_id=current_user.id
    )
    db.add(db_question)
    await db.commit()
    await db.refresh(db_question)
    return db_question

@router.get("/{question_id}", response_model=QuestionRead)
async def get_question(
    question_id: str,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Question).filter(Question.id == question_id))
    question = result.scalars().first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
        
    # Increment view count
    question.view_count += 1
    await db.commit()
    await db.refresh(question)
    
    return question

@router.put("/{question_id}", response_model=QuestionRead)
async def update_question(
    question_id: str,
    question_in: QuestionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Question).filter(Question.id == question_id))
    question = result.scalars().first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
        
    if question.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    update_data = question_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(question, field, value)
        
    await db.commit()
    await db.refresh(question)
    return question

@router.delete("/{question_id}")
async def delete_question(
    question_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Question).filter(Question.id == question_id))
    question = result.scalars().first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
        
    if question.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    await db.delete(question)
    await db.commit()
    return {"message": "Question deleted successfully"}
