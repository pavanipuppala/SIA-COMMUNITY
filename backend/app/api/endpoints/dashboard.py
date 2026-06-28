from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.api.dependencies import get_db
from app.models.user import User

router = APIRouter()

@router.get("/overview")
async def get_dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get dashboard overview for the authenticated user.
    Aggregates learning points, rank, and recent activity.
    """
    # In a full implementation, this would aggregate from courses and discussions
    return {
        "learning_points": current_user.learning_points,
        "learning_rank": current_user.learning_rank,
        "recent_discussions": [],
        "announcements": []
    }
