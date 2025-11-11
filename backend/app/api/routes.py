from __future__ import annotations

from typing import AsyncGenerator

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import ORJSONResponse, StreamingResponse

from app.dependencies import get_ingestion_service, get_qa_service, get_settings_dep
from app.models.chat import QueryRequest
from app.services.ingest import DocumentIngestionService
from app.services.qa import QuestionAnswerService

router = APIRouter(default_response_class=ORJSONResponse)


@router.get("/health", status_code=status.HTTP_200_OK)
async def health_check():
    return {"status": "ok"}


@router.post("/upload", status_code=status.HTTP_200_OK)
async def upload_documents(
    files: list[UploadFile] = File(...),
    ingestion_service: DocumentIngestionService = Depends(get_ingestion_service),
):
    payload: list[tuple[str, bytes]] = []
    for upload in files:
        payload.append((upload.filename, await upload.read()))

    try:
        summary = ingestion_service.process_pdf_files(payload)
    except ValueError as error:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(error)) from error
    return {"processed_files": summary}


@router.post("/query", response_class=StreamingResponse)
async def query_documents(
    request: QueryRequest,
    qa_service: QuestionAnswerService = Depends(get_qa_service),
) -> StreamingResponse:
    async def token_stream() -> AsyncGenerator[bytes, None]:
        try:
            async for piece in qa_service.stream_answer(request.question):
                yield piece.encode("utf-8")
        except Exception as error:  # pragma: no cover - defensive guard
            message = getattr(error, "message", str(error)) or "Unexpected error"
            yield f"Error: {message}".encode("utf-8")

    return StreamingResponse(
        token_stream(),
        media_type="text/plain; charset=utf-8",
        headers={"Cache-Control": "no-cache"},
    )

