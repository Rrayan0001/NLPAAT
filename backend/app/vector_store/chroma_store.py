from __future__ import annotations

from pathlib import Path
from typing import Iterable, Sequence

from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain.embeddings import CacheBackedEmbeddings
from langchain.storage import LocalFileStore
from langchain_community.embeddings import SentenceTransformerEmbeddings

from app.core.config import Settings


class DocumentVectorStore:
    """Wrapper around Chroma for storing and querying document embeddings."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._persist_directory: Path = settings.chroma_persist_directory
        self._collection_name = settings.chroma_collection_name

        self._embedder = self._build_embedder(settings.embedding_model)
        self._vector_store = self._build_chroma()

    def _build_embedder(self, model_name: str) -> CacheBackedEmbeddings:
        """Create a cached embedding model to avoid recomputation."""
        embedding = SentenceTransformerEmbeddings(model_name=model_name)
        cache_dir = self._persist_directory / "embedding_cache"
        cache_dir.mkdir(parents=True, exist_ok=True)
        cache = LocalFileStore(str(cache_dir))
        return CacheBackedEmbeddings.from_bytes_store(embedding, cache)

    def _build_chroma(self) -> Chroma:
        return Chroma(
            collection_name=self._collection_name,
            embedding_function=self._embedder,
            persist_directory=str(self._persist_directory),
        )

    def add_documents(self, documents: Iterable[Document]) -> int:
        docs = list(documents)
        if not docs:
            return 0

        self._vector_store.add_documents(docs)
        self._vector_store.persist()
        return len(docs)

    def similarity_search(self, query: str, k: int) -> Sequence[Document]:
        return self._vector_store.similarity_search(query, k=k)

