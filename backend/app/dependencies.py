from __future__ import annotations

from functools import lru_cache

from app.core.config import Settings, get_settings
from app.services.ingest import DocumentIngestionService
from app.services.qa import QuestionAnswerService
from app.vector_store.chroma_store import DocumentVectorStore

_settings: Settings = get_settings()
_vector_store = DocumentVectorStore(_settings)


def get_settings_dep() -> Settings:
    return _settings


def get_vector_store_dep() -> DocumentVectorStore:
    return _vector_store


def get_ingestion_service() -> DocumentIngestionService:
    return DocumentIngestionService(_settings, _vector_store)


@lru_cache
def _get_cached_qa_service() -> QuestionAnswerService:
    return QuestionAnswerService(_settings, _vector_store)


def get_qa_service() -> QuestionAnswerService:
    return _get_cached_qa_service()

