#!/usr/bin/env python3
"""
Run the WholeLoaf RAG backend locally.

Usage:
    cd backend && python run.py

Or:
    cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
"""

import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
