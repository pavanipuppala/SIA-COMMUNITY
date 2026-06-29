from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import List, Any
import uuid

from app.database.session import get_db
from app.models.profile import Profile
from app.models.user import User
from app.models.question import Question
from app.models.answer import Answer
from app.schemas.profile import ProfileCreate, ProfileUpdate, ProfileOut

router = APIRouter()

@router.get("/{user_id_or_username}", response_model=ProfileOut)
async def get_profile(user_id_or_username: str, db: AsyncSession = Depends(get_db)) -> Any:
    # 1. Fetch user by ID or Username
    user_result = await db.execute(
        select(User).filter((User.id == user_id_or_username) | (User.username == user_id_or_username))
    )
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # 2. Fetch profile
    result = await db.execute(select(Profile).filter(Profile.user_id == user.id))
    profile = result.scalars().first()
    
    # Auto-initialize default profile if it doesn't exist yet
    if not profile:
        profile = Profile(
            id=str(uuid.uuid4()),
            user_id=user.id,
            avatar_url="",
            cover_image_url="",
            bio="",
            institution="",
            skills="",
            interests="",
            learning_rank="Novice",
            learning_points=0,
            questions_asked=0,
            answers_given=0,
            verified_answers=0,
            is_private=False
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)

    # 3. Dynamic questions & answers counters
    q_count_res = await db.execute(select(func.count(Question.id)).filter(Question.author_id == user.id))
    q_count = q_count_res.scalar() or 0
    
    a_count_res = await db.execute(select(func.count(Answer.id)).filter(Answer.author_id == user.id))
    a_count = a_count_res.scalar() or 0
    
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "avatar_url": profile.avatar_url,
        "cover_image_url": profile.cover_image_url,
        "bio": profile.bio,
        "institution": profile.institution,
        "skills": profile.skills,
        "interests": profile.interests,
        "is_private": profile.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": q_count,
        "answers_given": a_count,
        "verified_answers": profile.verified_answers,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at
    }

@router.post("/", response_model=ProfileOut)
async def create_profile(profile_in: ProfileCreate, user_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    user_result = await db.execute(select(User).filter(User.id == user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    existing = result.scalars().first()
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists for this user")
    
    db_obj = Profile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        **profile_in.dict()
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    return {
        "id": db_obj.id,
        "user_id": db_obj.user_id,
        "avatar_url": db_obj.avatar_url,
        "cover_image_url": db_obj.cover_image_url,
        "bio": db_obj.bio,
        "institution": db_obj.institution,
        "skills": db_obj.skills,
        "interests": db_obj.interests,
        "is_private": db_obj.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": 0,
        "answers_given": 0,
        "verified_answers": 0,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at
    }

@router.put("/{user_id}", response_model=ProfileOut)
async def update_profile(user_id: str, profile_in: ProfileUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    user_result = await db.execute(select(User).filter(User.id == user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = profile_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)
        
    await db.commit()
    await db.refresh(profile)
    
    q_count_res = await db.execute(select(func.count(Question.id)).filter(Question.author_id == user.id))
    q_count = q_count_res.scalar() or 0
    
    a_count_res = await db.execute(select(func.count(Answer.id)).filter(Answer.author_id == user.id))
    a_count = a_count_res.scalar() or 0
    
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "avatar_url": profile.avatar_url,
        "cover_image_url": profile.cover_image_url,
        "bio": profile.bio,
        "institution": profile.institution,
        "skills": profile.skills,
        "interests": profile.interests,
        "is_private": profile.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": q_count,
        "answers_given": a_count,
        "verified_answers": profile.verified_answers,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at
    }
