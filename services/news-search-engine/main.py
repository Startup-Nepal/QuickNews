import os
from fastapi import FastAPI, Query, HTTPException
from typing import List, Optional
from dotenv import load_dotenv

from api_clients.newsapi import NewsAPIClient
from services.search_service import SearchService
from services.cache_service import CacheService
from services.summarizer_service import SummarizerService
from services.translation_service import TranslationService
from models.article import Article
from pydantic import BaseModel

class TranslationRequest(BaseModel):
    text: str
    target_lang: str

class TranslationResponse(BaseModel):
    translated_text: str

class BatchTranslationRequest(BaseModel):
    texts: List[str]
    target_lang: str

class BatchTranslationResponse(BaseModel):
    translated_texts: List[str]

load_dotenv()

app = FastAPI(title="Nepal News Search Engine", version="1.0.0")

# Initialize shared components (will be set on startup)
cache: CacheService = None
summarizer: SummarizerService = None
translation_service: TranslationService = None
search_service: SearchService = None
clients = []

@app.on_event("startup")
async def startup_event():
    global cache, summarizer, translation_service, search_service, clients
    
    # Initialize Cache with the running loop
    cache = CacheService(
        host=os.getenv("REDIS_HOST", "localhost"),
        port=int(os.getenv("REDIS_PORT", 6379))
    )
    
    # Setup API clients
    clients = [
        NewsAPIClient(api_key=os.getenv("NEWSAPI_KEY", ""))
    ]
    
    # Initialize Summarizer and Translation
    summarizer = SummarizerService()
    translation_service = TranslationService(cache)
    search_service = SearchService(clients, cache, summarizer)
    print("✓ All services initialized correctly in lifespan")

@app.get("/api/v1/search", response_model=List[Article])
async def search_news(
    q: str = Query(..., min_length=2, description="Search term"),
    limit: int = Query(20, le=50, description="Max results")
):
    """
    On-demand search for Nepal-related news.
    1. Checks Redis cache
    2. Parallel fetches from multiple APIs
    3. Filters for Nepal relevance
    4. Calculates confidence score
    5. Returns unified schema
    """
    try:
        articles = await search_service.search_nepal_news(q, limit)
        return articles
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/translate", response_model=TranslationResponse)
async def translate_text(request: TranslationRequest):
    """
    Translates text to target language (ne, roman_ne).
    """
    try:
        translated = await translation_service.translate(request.text, request.target_lang)
        return TranslationResponse(translated_text=translated)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/translate/batch", response_model=BatchTranslationResponse)
async def translate_batch(request: BatchTranslationRequest):
    """
    Translates multiple texts to target language.
    """
    try:
        translated = await translation_service.batch_translate(request.texts, request.target_lang)
        return BatchTranslationResponse(translated_texts=translated)
    except Exception as e:
        print(f"BATCH TRANSLATION ERROR: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

class DeduplicationRequest(BaseModel):
    articles: List[Article]

@app.post("/api/v1/deduplicate", response_model=List[Article])
async def deduplicate_articles(request: DeduplicationRequest):
    """
    💡 Semantic Deduplication Model Service.
    Takes a list of candidate articles and filters out duplicates based on title/content similarity.
    """
    try:
        # Use the detector already initialized in search_service
        return search_service.duplicate_detector.filter_unique_articles(request.articles)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.on_event("shutdown")
async def shutdown_event():
    await cache.close()
    for client in clients:
        await client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
