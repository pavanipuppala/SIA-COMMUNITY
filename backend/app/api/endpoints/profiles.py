from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Any
import uuid

from app.database.session import get_db
from app.models.profile import Profile
from app.schemas.profile import ProfileCreate, ProfileUpdate, ProfileOut

router = APIRouter()

@router.get("/{user_id}", response_model=ProfileOut)
async def get_profile(user_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.post("/", response_model=ProfileOut)
async def create_profile(profile_in: ProfileCreate, user_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    # In a real app we extract user_id from token, using explicitly passed for MVP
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
    return db_obj

@router.put("/{user_id}", response_model=ProfileOut)
async def update_profile(user_id: str, profile_in: ProfileUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = profile_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)
        
    await db.commit()
    await db.refresh(profile)
    return profile
