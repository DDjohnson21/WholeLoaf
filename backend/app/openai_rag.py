"""
OpenAI RAG client (simple context-based retrieval).

Loads docs into memory and injects them into the prompt. Works for small doc sets.
For large doc sets, consider using embeddings + vector store.
"""

from pathlib import Path
from typing import Optional

from openai import OpenAI


class OpenAIRAGClient:
    """
    Simple RAG client for OpenAI: loads docs into memory, passes as context.
    """

    def __init__(self, api_key: str, model: str = "gpt-4o-mini"):
        self.client = OpenAI(api_key=api_key)
        self.model = model
        self._docs: dict[str, str] = {}  # filename -> content
        self._store_name: Optional[str] = None

    def create_store(self, display_name: str = "WholeLoaf Knowledge Base") -> str:
        """No-op for API compatibility. Returns placeholder."""
        self._store_name = "openai-in-memory"
        return self._store_name

    def upload_file(self, file_path: Path, store_name: Optional[str] = None) -> None:
        """Load a file into memory."""
        content = file_path.read_text(encoding="utf-8", errors="ignore")
        self._docs[file_path.name] = content

    def load_docs(self, docs_dir: Path, store_name: Optional[str] = None) -> int:
        """Load supported files from docs_dir into memory (.txt, .md; .pdf requires pypdf)."""
        count = 0
        for f in docs_dir.iterdir():
            if not f.is_file():
                continue
            ext = f.suffix.lower()
            if ext in {".txt", ".md"}:
                self._docs[f.name] = f.read_text(encoding="utf-8", errors="ignore")
                count += 1
            elif ext == ".pdf":
                try:
                    import pypdf
                    reader = pypdf.PdfReader(f)
                    text = "\n".join((p.extract_text() or "") for p in reader.pages)
                    self._docs[f.name] = text
                    count += 1
                except Exception:
                    pass  # Skip if pypdf not installed or PDF unreadable
        return count

    def ask(
        self,
        question: str,
        system_prompt: str,
        store_name: Optional[str] = None,
        top_k: int = 5,
    ) -> tuple[str, list[dict]]:
        """Ask a question using docs as context."""
        if not self._docs:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": question},
                ],
                max_tokens=1024,
            )
            text = response.choices[0].message.content or "I couldn't generate a response."
            return text, []

        # Build context from docs (simple concatenation, truncated)
        max_chars = 12000  # Leave room for question + response
        chunks: list[tuple[str, str]] = []
        total = 0
        for name, content in list(self._docs.items())[:top_k * 2]:
            excerpt = content[:2000].strip()
            if excerpt and total + len(excerpt) < max_chars:
                chunks.append((name, excerpt))
                total += len(excerpt)

        context = "\n\n".join(
            f"--- {name} ---\n{text}" for name, text in chunks
        )
        user_content = f"Context from knowledge base:\n\n{context}\n\nUser question: {question}"

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            max_tokens=1024,
        )
        text = response.choices[0].message.content or "I couldn't generate a response."

        sources = [{"title": name, "text_snippet": content[:200] + "..."} for name, content in chunks]
        return text, sources
