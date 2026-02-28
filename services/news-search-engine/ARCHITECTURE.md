# Nepal News Search Engine Architecture

## Overview

A high-performance, async Python system designed to fetch Nepal-related news on-demand. It strictly avoids scraping and follows a search-triggered flow.

## 🏗 layers & Responsibilities

1. **Route Layer (`main.py`)**:
   - Entry point using FastAPI.
   - Handles request validation, dependency injection, and error responses.

2. **Orchestration Layer (`search_service.py`)**:
   - The "Director" of the flow.
   - Normalizes queries, triggers parallel API calls via `asyncio.gather`.
   - Coordinates caching, filtering, and deduplication.

3. **Adapter Layer (`api_clients/`)**:
   - Implements source-specific logic (NewsAPI, GNews, etc.).
   - Normalizes heterogeneous API responses into the unified `Article` Pydantic model.

4. **Logic Layer (`relevance_filter.py`)**:
   - Implements multi-layer scoring (Keywords, Source, NER).
   - Assigns a `confidence_score` (0.0 - 1.0) and lists matched keywords.

5. **Storage Layer (`storage/`) / Cache**:
   - Redis for temporary storage of search results (TTL 5-15 mins).
   - Structured for high performance to ensure "on-demand" doesn't mean "slow".

## 🧠 Confidence Score Logic

- **Base Score: 0.0**
- **Title Match**: +40 pts if a keyword (e.g., "Kathmandu", "Oli") is in the title.
- **Summary Match**: +20 pts if a keyword is in the description.
- **Source Trust**: +30 pts if the publisher is a recognized Nepal media outlet (e.g., Kathmandu Post).
- **Normalized**: Total / 100, clamped at 1.0.

## 🚀 Performance Optimization

- **Async I/O**: Uses `httpx` and `asyncio` for non-blocking parallel requests.
- **Cache-First**: Redis reduces API latency and avoids quota exhaustion for identical queries.
- **Deduplication**: Filters out duplicate stories across different platforms using URL matching.
