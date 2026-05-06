from fastapi import HTTPException, UploadFile
from fastapi.responses import Response

from app.schemas.auth_schema import UserProfile
from app.schemas.owner_schema import (
    AnalyticsResponse,
    CreateRestaurantRequest,
    MenuVersionsResponse,
    OwnerLimitsResponse,
    OwnerRestaurantsResponse,
    UpdateRestaurantRequest,
    UploadResponse,
)
from app.schemas.restaurant_schema import Restaurant
from app.services import normaldocument_service


async def upload_menu(
    file: UploadFile,
    user: UserProfile,
    name: str,
    accent_color: str,
) -> UploadResponse:
    try:
        file_bytes = await file.read()
        restaurant_id, qr_url, indexed_chunks, rag_ready = owner_service.process_upload_menu(
            file.filename,
            user.id,
            name,
            accent_color,
            file_bytes,
            enforce_limits=user.role != "admin",
        )
    except ValueError as exc:
        message = str(exc)
        if "Free tier limit" in message:
            raise HTTPException(status_code=403, detail=message) from exc
        if "File too large" in message:
            raise HTTPException(status_code=413, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc

    return UploadResponse(
        id=restaurant_id,
        qr_url=qr_url,
        indexed_chunks=indexed_chunks,
        rag_ready=rag_ready,
    )


async def upload_menu_for_restaurant(
    restaurant_id: str,
    file: UploadFile,
    user: UserProfile,
    name: str,
    accent_color: str,
) -> UploadResponse:
    try:
        file_bytes = await file.read()
        resolved_id, qr_url, indexed_chunks, rag_ready = owner_service.process_upload_menu(
            file.filename,
            user.id,
            name,
            accent_color,
            file_bytes,
            restaurant_id=restaurant_id,
            enforce_limits=user.role != "admin",
        )
    except ValueError as exc:
        message = str(exc)
        if "Free tier limit" in message:
            raise HTTPException(status_code=403, detail=message) from exc
        if "File too large" in message:
            raise HTTPException(status_code=413, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc

    return UploadResponse(
        id=resolved_id,
        qr_url=qr_url,
        indexed_chunks=indexed_chunks,
        rag_ready=rag_ready,
    )


async def create_restaurant(user: UserProfile, payload: CreateRestaurantRequest) -> Restaurant:
    try:
        return owner_service.process_create_restaurant(
            user.id,
            payload.name,
            payload.accent_color,
            enforce_limits=user.role != "admin",
        )
    except ValueError as exc:
        message = str(exc)
        if "Free tier limit" in message:
            raise HTTPException(status_code=403, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc


async def delete_restaurant(restaurant_id: str) -> dict[str, str]:
    deleted = owner_service.process_delete_restaurant(restaurant_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "restaurant_deleted", "restaurant_id": restaurant_id}


async def list_owner_restaurants(user: UserProfile) -> OwnerRestaurantsResponse:
    if user.role == "admin":
        return owner_service.process_all_restaurants()
    return owner_service.process_owner_restaurants(user.id)


async def get_owner_limits(user: UserProfile) -> OwnerLimitsResponse:
    return owner_service.process_owner_limits(user.id)


async def get_restaurant(restaurant_id: str) -> Restaurant:
    restaurant = owner_service.process_get_restaurant(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def update_restaurant(restaurant_id: str, payload: UpdateRestaurantRequest) -> Restaurant:
    restaurant = owner_service.process_update_restaurant(
        restaurant_id,
        payload.name,
        payload.accent_color,
    )
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def delete_menu(restaurant_id: str) -> dict[str, str]:
    deleted = owner_service.process_delete_menu(restaurant_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "menu_deleted"}


async def get_analytics(restaurant_id: str) -> AnalyticsResponse:
    analytics = owner_service.process_analytics(restaurant_id)
    if not analytics:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return analytics


async def get_qr(restaurant_id: str) -> Response:
    png_data = owner_service.process_qr_code(restaurant_id)
    if not png_data:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return Response(content=png_data, media_type="image/png")


async def list_menu_versions(restaurant_id: str) -> MenuVersionsResponse:
    restaurant = owner_service.process_get_restaurant(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return owner_service.process_owner_menu_versions(restaurant_id)


async def delete_menu_version(restaurant_id: str, menu_id: str) -> dict[str, str]:
    deleted = owner_service.process_delete_menu_version(restaurant_id, menu_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Menu version not found")
    return {"status": "menu_version_deleted", "menu_id": menu_id}


async def record_qr_scan(restaurant_id: str) -> None:
    owner_service.process_record_qr_scan(restaurant_id)


async def download_menu_pdf(restaurant_id: str, menu_id: str):
    """Serve PDF download for a menu version."""
    from fastapi.responses import FileResponse
    from pathlib import Path
    
    # Get the menu version to verify it exists
    restaurant = owner_service.process_get_restaurant(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    menu_versions = owner_service.process_owner_menu_versions(restaurant_id)
    
    menu_file = None
    for menu in menu_versions.menus:
        if menu.id == menu_id:
            menu_file = menu
            break
    
    if not menu_file:
        raise HTTPException(status_code=404, detail="Menu version not found")
    
    # Try to get PDF from database first
    from app.db.sql_models import MenuVersionRecord
    from app.db.sql_db import SessionLocal
    
    try:
        with SessionLocal() as session:
            record = session.query(MenuVersionRecord).filter(
                MenuVersionRecord.id == menu_id,
                MenuVersionRecord.restaurant_id == restaurant_id
            ).first()
            
            if record and record.pdf_data:
                # PDF exists in database, serve directly from bytes.
                return Response(
                    content=record.pdf_data,
                    media_type="application/pdf",
                    headers={
                        "Content-Disposition": f'inline; filename="{menu_file.file_name}"',
                        "Content-Length": str(len(record.pdf_data)),
                    },
                )
    except Exception:
        pass  # Fall through to filesystem check
    
    # Fall back to checking filesystem
    possible_paths = [
        Path(f"/app/storage/menus/{restaurant_id}/{menu_id}/{menu_file.file_name}"),
        Path(f"/app/uploads/menus/{restaurant_id}/{menu_id}/{menu_file.file_name}"),
        Path(f"/tmp/menus/{restaurant_id}/{menu_file.file_name}"),
    ]
    
    for path in possible_paths:
        if path.exists():
            return FileResponse(
                path=path,
                media_type="application/pdf",
                filename=menu_file.file_name
            )
    
    # PDF not found anywhere
    raise HTTPException(
        status_code=404, 
        detail=f"PDF file '{menu_file.file_name}' not available. Menu has been processed ({menu_file.indexed_chunks} chunks indexed)."
    )

async def upload_document(file: UploadFile, user: UserProfile) -> UploadResponse:
    try:
        file_bytes = await file.read()
        document_id = normaldocument_service.upload_document(
            file=file,
            user=user
        )
    except ValueError as exc:
        message = str(exc)
        if "File too large" in message:
            raise HTTPException(status_code=413, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc

    return UploadResponse(
        id=document_id,
        qr_url="",
        indexed_chunks=0,
        rag_ready=False,
    )