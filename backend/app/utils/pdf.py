from __future__ import annotations

from io import BytesIO
from typing import Iterable

import pdfplumber
from langchain_core.documents import Document
from pdfminer.pdfparser import PDFSyntaxError


def extract_documents_from_pdf(file_bytes: bytes, source_name: str) -> Iterable[Document]:
    buffer = BytesIO(file_bytes)
    try:
        with pdfplumber.open(buffer) as pdf:
            for page_number, page in enumerate(pdf.pages, start=1):
                text = page.extract_text() or ""
                if not text.strip():
                    continue

                yield Document(
                    page_content=text,
                    metadata={"source": source_name, "page": page_number},
                )
    except PDFSyntaxError as error:
        raise ValueError(f"{source_name} is not a valid PDF file.") from error
    except Exception as error:
        raise ValueError(f"Failed to read {source_name}: {error}") from error

