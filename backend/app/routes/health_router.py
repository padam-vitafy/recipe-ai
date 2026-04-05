from fastapi import APIRouter

from app.controllers import health_controller

router = APIRouter(tags=["health"])


@router.get("/health")
async def healthcheck() -> dict[str, str]:
    return await health_controller.healthcheck()
