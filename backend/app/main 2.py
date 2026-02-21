"""
WholeLoaf RAG Backend - FastAPI application.

Endpoints:
- POST /ask        - Ask a question, get RAG answer with sources
- POST /docs/load  - Load local docs from docs/ into the knowledge base
- GET /health      - Health check
"""

import traceback
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .config import Settings, get_settings
from .gemini_rag import GeminiRAGClient
from .openai_rag import OpenAIRAGClient
from .prompts import WHOLELOAF_SYSTEM_PROMPT

# Global RAG client (created at startup)
rag_client: Optional[GeminiRAGClient | OpenAIRAGClient] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup: Initialize AI client (OpenAI or Gemini) and optionally load docs.
    Shutdown: Clean up.
    """
    global rag_client
    try:
        settings = get_settings()
        ok, err = settings.is_configured()
        if not ok:
            raise ValueError(err or "AI provider not configured.")
        if settings.provider == "openai":
            rag_client = OpenAIRAGClient(
                api_key=settings.openai_api_key,
                model=settings.openai_model,
            )
        else:
            rag_client = GeminiRAGClient(
                api_key=settings.gemini_api_key,
                model=settings.gemini_model,
            )
        rag_client.create_store()
        docs_dir = Path(settings.docs_dir)
        if docs_dir.exists():
            count = rag_client.load_docs(docs_dir)
            print(f"[WholeLoaf] Loaded {count} doc(s) into knowledge base ({settings.provider})")
        else:
            print(f"[WholeLoaf] No docs folder found. Use POST /docs/load after adding files.")
    except Exception as e:
        print(f"[WholeLoaf] Startup warning: {e}")
        print("  Set AI_PROVIDER and the matching API key in .env.local to run.")
    yield
    rag_client = None


app = FastAPI(
    title="WholeLoaf RAG API",
    description="AI financial education assistant backed by your documents.",
    version="0.1.0",
    lifespan=lifespan,
)

# Allow frontend (e.g. Next.js) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, set specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Request / Response models ---


class AskRequest(BaseModel):
    """Request body for POST /ask."""

    question: str = Field(..., min_length=1, max_length=2000, description="User question")


class SourceReference(BaseModel):
    """A source document reference."""

    title: str = Field(..., description="Document or file name")
    text_snippet: str = Field(default="", description="Snippet of retrieved text")


class AskResponse(BaseModel):
    """Response from POST /ask."""

    answer: str = Field(..., description="AI answer based on retrieved context")
    sources: list[SourceReference] = Field(
        default_factory=list, description="Source documents used"
    )


class LoadDocsResponse(BaseModel):
    """Response from POST /docs/load."""

    message: str
    files_loaded: int
    store_name: Optional[str] = None


# --- Endpoints ---


@app.get("/health")
def health():
    """Health check for load balancers and monitoring."""
    return {"status": "ok", "service": "wholeloaf-rag"}


@app.post("/ask", response_model=AskResponse)
def ask(request: AskRequest):
    """
    Ask a question. The AI answers only from the knowledge base.
    Returns the answer plus source references (file names at minimum).
    """
    if rag_client is None:
        raise HTTPException(
            status_code=503,
            detail="RAG service not initialized. Check AI_PROVIDER and API keys in .env.local.",
        )

    try:
        answer, sources = rag_client.ask(
            question=request.question,
            system_prompt=WHOLELOAF_SYSTEM_PROMPT,
            top_k=5,
        )
        return AskResponse(
            answer=answer,
            sources=[SourceReference(title=s["title"], text_snippet=s.get("text_snippet", "")) for s in sources],
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate answer: {str(e)}",
        )


@app.post("/docs/load", response_model=LoadDocsResponse)
def load_docs():
    """
    Reload documents from the docs/ folder into the knowledge base.
    Call this after adding or updating files in backend/docs/.
    """
    if rag_client is None:
        raise HTTPException(
            status_code=503,
            detail="RAG service not initialized. Check AI_PROVIDER and API keys in .env.local.",
        )

    try:
        settings = get_settings()
        docs_dir = Path(settings.docs_dir)
        if not docs_dir.exists():
            docs_dir.mkdir(parents=True, exist_ok=True)
            return LoadDocsResponse(
                message="Docs folder created. Add .txt, .md, or .pdf files and call /docs/load again.",
                files_loaded=0,
            )

        # Create a new store and reload (File Search: each load creates fresh index from files)
        rag_client.create_store()
        count = rag_client.load_docs(docs_dir)
        return LoadDocsResponse(
            message=f"Loaded {count} file(s) into knowledge base.",
            files_loaded=count,
            store_name=getattr(rag_client, "_store_name", None),
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to load docs: {str(e)}",
        )
