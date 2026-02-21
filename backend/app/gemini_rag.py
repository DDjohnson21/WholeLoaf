"""
Gemini File Search RAG client.

Uses Google's managed File Search to:
1. Create a File Search Store (cloud-managed index)
2. Upload local docs to the store
3. Query with natural language and get answers with citations

File Search handles chunking, embeddings, and retrieval automatically.
Files are uploaded to Google's infrastructure and indexed there.
"""

import time
from pathlib import Path
from typing import Optional

from google import genai
from google.genai import types


class GeminiRAGClient:
    """
    RAG client using Gemini File Search (managed RAG).
    """

    def __init__(self, api_key: str, model: str = "gemini-2.5-flash"):
        self.client = genai.Client(api_key=api_key)
        self.model = model
        self._store_name: Optional[str] = None

    def create_store(self, display_name: str = "WholeLoaf Knowledge Base") -> str:
        """
        Create a new File Search Store.
        Returns the store name (resource path) for use in queries.
        """
        store = self.client.file_search_stores.create(
            config=types.CreateFileSearchStoreConfig(display_name=display_name)
        )
        self._store_name = store.name
        return store.name

    def upload_file(self, file_path: Path, store_name: Optional[str] = None) -> None:
        """
        Upload a single file to the File Search store.
        Waits for indexing to complete before returning.
        """
        store = store_name or self._store_name
        if not store:
            raise ValueError("No store created. Call create_store() first.")

        # Use filename without extension as display name
        display_name = file_path.stem.replace("_", " ").replace("-", " ").title()

        upload_op = self.client.file_search_stores.upload_to_file_search_store(
            file_search_store_name=store,
            file=str(file_path),
            config=types.UploadToFileSearchStoreConfig(display_name=display_name),
        )

        # Poll until processing is complete
        while not (upload_op := self.client.operations.get(upload_op)).done:
            time.sleep(1)

    def load_docs(self, docs_dir: Path, store_name: Optional[str] = None) -> int:
        """
        Load all supported files from docs_dir into the File Search store.
        Supports: .txt, .md, .pdf
        Returns the number of files uploaded.
        """
        supported = {".txt", ".md", ".pdf"}
        files = [f for f in docs_dir.iterdir() if f.is_file() and f.suffix.lower() in supported]
        count = 0
        for f in files:
            self.upload_file(f, store_name)
            count += 1
        return count

    def ask(
        self,
        question: str,
        system_prompt: str,
        store_name: Optional[str] = None,
        top_k: int = 5,
    ) -> tuple[str, list[dict]]:
        """
        Ask a question using the File Search store.
        Returns (answer_text, sources) where sources is a list of {title, text_snippet}.
        """
        store = store_name or self._store_name
        if not store:
            raise ValueError("No store created. Load docs first.")

        # Build the user message with system instructions as context
        user_content = f"{system_prompt}\n\nUser question: {question}"

        response = self.client.models.generate_content(
            model=self.model,
            contents=user_content,
            config=types.GenerateContentConfig(
                tools=[
                    types.Tool(
                        file_search=types.FileSearch(
                            file_search_store_names=[store],
                            top_k=top_k,
                        )
                    )
                ]
            ),
        )

        answer = response.text or "I couldn't generate a response."

        # Extract sources from grounding metadata
        sources: list[dict] = []
        if response.candidates and response.candidates[0].grounding_metadata:
            grounding = response.candidates[0].grounding_metadata
            if grounding.grounding_chunks:
                seen = set()
                for chunk in grounding.grounding_chunks:
                    ctx = chunk.retrieved_context
                    title = getattr(ctx, "title", "Unknown")
                    text = getattr(ctx, "text", "")[:200] + "..." if getattr(ctx, "text", "") else ""
                    key = (title, text[:50])
                    if key not in seen:
                        seen.add(key)
                        sources.append({"title": title, "text_snippet": text})

        return answer, sources
