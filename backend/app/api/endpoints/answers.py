from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import uuid

from app.api.dependencies import get_current_user, get_db
from app.schemas.answer import AnswerRead, AnswerCreate, AnswerUpdate
from app.models.answer import Answer
from app.models.user import User

router = APIRouter()

@router.get("/question/{question_id}", response_model=List[AnswerRead])
async def get_answers_for_question(
    question_id: str,
    db: AsyncSession = Depends(get_db)
):
    query = select(Answer).filter(Answer.question_id == question_id)
    result = await db.execute(query)
    answers = result.scalars().all()
    return answers

@router.post("", response_model=AnswerRead)
async def create_answer(
    answer_in: AnswerCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_answer = Answer(
        id=str(uuid.uuid4()),
        content=answer_in.content,
        question_id=answer_in.question_id,
        author_id=current_user.id
    )
    db.add(db_answer)
    await db.commit()
    await db.refresh(db_answer)
    return db_answer

@router.put("/{answer_id}", response_model=AnswerRead)
async def update_answer(
    answer_id: str,
    answer_in: AnswerUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Answer).filter(Answer.id == answer_id))
    answer = result.scalars().first()
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")
        
    if answer.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    answer.content = answer_in.content
    await db.commit()
    await db.refresh(answer)
    return answer

@router.delete("/{answer_id}")
async def delete_answer(
    answer_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Answer).filter(Answer.id == answer_id))
    answer = result.scalars().first()
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")
        
    if answer.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    await db.delete(answer)
    await db.commit()
    return {"message": "Answer deleted successfully"}
