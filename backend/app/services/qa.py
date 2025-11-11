from __future__ import annotations

from typing import AsyncGenerator, Sequence

from groq import AsyncGroq
from langchain_core.documents import Document

from app.core.config import Settings
from app.vector_store.chroma_store import DocumentVectorStore

CONTEXT_SYSTEM_PROMPT = (
    "You are an intelligent assistant helping users understand PDF documents. "
    "Rely on the provided context to craft complete, helpful answers. "
    "Synthesize and expand on the key points; if the documents only give a high-level mention, "
    "explain what is described and outline reasonable inferences or next steps. "
    "Only state that the information is missing when there is truly nothing relevant in the context, "
    "and in that case also summarize what the documents do contain."
)

GENERAL_SYSTEM_PROMPT = (
    "You are a helpful and concise assistant. Answer the user's question directly. "
    "Where appropriate, explain your reasoning and offer clear next steps."
)


class QuestionAnswerService:
    def __init__(self, settings: Settings, vector_store: DocumentVectorStore) -> None:
        if not settings.groq_api_key:
            raise ValueError("Groq API key is not configured.")

        self._settings = settings
        self._vector_store = vector_store
        self._client = AsyncGroq(api_key=settings.groq_api_key)

    def _retrieve_documents(self, question: str) -> Sequence[Document]:
        return self._vector_store.similarity_search(
            question,
            k=self._settings.max_chunks,
        )

    async def stream_answer(self, question: str) -> AsyncGenerator[str, None]:
        documents = self._retrieve_documents(question)
        if not documents:
            stream = await self._client.chat.completions.create(
                model=self._settings.groq_model,
                messages=[
                    {"role": "system", "content": GENERAL_SYSTEM_PROMPT},
                    {"role": "user", "content": question},
                ],
                stream=True,
            )
            async for chunk in stream:
                for choice in getattr(chunk, "choices", []):
                    delta = getattr(choice, "delta", None)
                    if delta and delta.content:
                        yield delta.content
            return

        context = "\n\n".join(
            f"[Source: {doc.metadata.get('source', 'unknown')} - Page {doc.metadata.get('page', '?')}]\n{doc.page_content}"
            for doc in documents
        )

        messages = [
            {"role": "system", "content": CONTEXT_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"CONTEXT:\n{context}\n\nQUESTION:\n{question}",
            },
        ]

        stream = await self._client.chat.completions.create(
            model=self._settings.groq_model,
            messages=messages,
            stream=True,
        )

        async for chunk in stream:
            for choice in getattr(chunk, "choices", []):
                delta = getattr(choice, "delta", None)
                if delta and delta.content:
                    yield delta.content

