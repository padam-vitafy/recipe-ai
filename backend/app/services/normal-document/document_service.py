
from http.client import HTTPException

from backend.app.schemas.auth_schema import UserProfile
from backend.app.schemas.owner_schema import UploadResponse
from backend.app.services import owner_service
from fastapi import UploadFile, Depends


async def upload_document (file: UploadFile, user: UserProfile) -> UploadResponse:
        """Process uploaded document file and return document ID."""
        try:
            file_bytes = await file.read()
            document_id = await process_upload_document(
                file=file,
                user=user
            )
        except ValueError as exc:
            message = str(exc)
            if "Free tier limit" in message:
                raise HTTPException(status_code=403, detail=message) from exc
            if "File too large" in message:
                raise HTTPException(status_code=413, detail=message) from exc
            raise HTTPException(status_code=400, detail=message) from exc
    
        return UploadResponse(
            id=document_id,
        )



async def process_upload_document(file: UploadFile, user: UserProfile) -> str:
    """Process uploaded document file and return document ID."""
    try:
         #document parsing and processing logic here, e.g. extract text, create chunks, store in vector DB
        # For demonstration, we just return a dummy document ID.
        document_id = "doc_" + file.filename
        
    except Exception as exc:
        raise ValueError(f"Failed to process document: {str(exc)}") from exc    


    except ValueError as exc:
        message = str(exc)
        if "Free tier limit" in message:
            raise HTTPException(status_code=403, detail=message) from exc
        if "File too large" in message:
            raise HTTPException(status_code=413, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc

    return document_id