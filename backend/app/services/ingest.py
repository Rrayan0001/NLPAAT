from __future__ import annotations

from typing import Iterable, Sequence

from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

from app.core.config import Settings
from app.utils.pdf import extract_documents_from_pdf
from app.vector_store.chroma_store import DocumentVectorStore


class DocumentIngestionService:
    def __init__(self, settings: Settings, vector_store: DocumentVectorStore) -> None:
        self._settings = settings
        self._vector_store = vector_store
        self._splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.chunk_size,
            chunk_overlap=settings.chunk_overlap,
        )

    def process_pdf_files(self, files: Sequence[tuple[str, bytes]]) -> dict[str, int]:
        summary: dict[str, int] = {}
        for file_name, content in files:
            page_documents = list(extract_documents_from_pdf(content, file_name))
            if not page_documents:
                summary[file_name] = 0
                continue

            chunks = self._splitter.split_documents(page_documents)

            full_text = "\n\n".join(doc.page_content for doc in page_documents)
            overview_snippet = full_text[:5000].strip()
            if overview_snippet:
                chunks.append(
                    Document(
                        page_content=f"Document overview for {file_name}:\n{overview_snippet}",
                        metadata={"source": file_name, "page": "overview"},
                    )
                )

            added = self._vector_store.add_documents(chunks)
            summary[file_name] = added
        return summary

