from app.services import health_service


async def healthcheck() -> dict[str, str]:
    return health_service.process_healthcheck()
