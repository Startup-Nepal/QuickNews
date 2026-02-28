import asyncio
from datetime import datetime
from typing import List
import json
import httpx
from bs4 import BeautifulSoup
from models.article import Article
from api_clients.base import BaseNewsClient
from services.relevance_filter import RelevanceFilter
from services.cache_service import CacheService
from services.summarizer_service import SummarizerService

from services.duplicate_detector import DuplicateDetector

class SearchService:
    def __init__(self, clients: List[BaseNewsClient], cache: CacheService, summarizer: SummarizerService):
        self.clients = clients
        self.cache = cache
        self.summarizer = summarizer
        self.duplicate_detector = DuplicateDetector(threshold=0.70)

    async def search_nepal_news(self, query: str, limit: int = 20) -> List[Article]:
        # 1. Check Cache
        cache_key = f"search:nepal:{query.lower().strip()}"
        cached_data = await self.cache.get(cache_key)
        if cached_data:
            return [Article(**item) for item in json.loads(cached_data)]

        # 2. Enrich Query with Nepal context
        enriched_query = f"{query} Nepal"
        
        # 3. Parallel Fetching
        tasks = [client.search(enriched_query, limit=limit) for client in self.clients]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        all_articles = []
        for result in results:
            if isinstance(result, list):
                all_articles.extend(result)
            else:
                # Log error or handle specific client failure
                print(f"Client error: {result}")

        # 4. Multi-Layer Filter & Scoring
        relevant_articles = [
            art for art in all_articles 
            if RelevanceFilter.is_relevant(art)
        ]

        # 5. Semantic Deduplication (Using DuplicateDetector model)
        final_list = self.duplicate_detector.filter_unique_articles(relevant_articles)

        # 6. Enhance and Summarize top results in parallel
        # Dynamically adjust top_n based on search type (background vs user)
        # For now, keeping it at 3 for a balance of quality and speed
        top_n = min(len(final_list), 3) 
        print(f"Enhancing and Summarizing top {top_n} articles...")

        async def enhance_article(client: httpx.AsyncClient, art: Article):
            content_for_summary = f"{art.title}. {art.summary}"
            
            # 6.1 Scrape additional context if needed (faster timeout)
            if len(content_for_summary.split()) < 40:
                try:
                    # Reduced timeout to 3s for faster overall response
                    resp = await client.get(art.url, timeout=3.0)
                    if resp.status_code == 200:
                        soup = BeautifulSoup(resp.text, 'html.parser')
                        # ... scraping logic ...
                        for script in soup(["script", "style"]):
                            script.decompose()
                        paragraphs = soup.find_all('p')
                        body_text = " ".join([p.get_text() for p in paragraphs[:2]]) # Only first 2 paragraphs for speed
                        if len(body_text.split()) > 30:
                            content_for_summary = f"{art.title}. {body_text}"
                        
                        # 6.1.1 Fetch image if missing
                        if not art.image_url:
                            og_image = soup.find("meta", property="og:image")
                            if og_image and og_image.get("content"):
                                art.image_url = og_image["content"]
                except Exception:
                    pass

            # 6.2 Generate summary (Run in thread pool as it's CPU/GPU bound)
            try:
                loop = asyncio.get_event_loop()
                # Summarizer is currently disabled (returns text as-is), so this is fast
                art.summary = await loop.run_in_executor(None, self.summarizer.summarize, content_for_summary)
            except Exception:
                pass

        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
            enrich_tasks = [enhance_article(client, final_list[i]) for i in range(top_n)]
            await asyncio.gather(*enrich_tasks)

        # 7. Cache Results (TTL: 10 minutes)
        if final_list:
            # Use Pydantic's json serialization to handle datetime objects
            serializable = [art.model_dump() if hasattr(art, 'model_dump') else art.dict() for art in final_list]
            
            # Helper to handle datetime in json.dumps
            def json_serial(obj):
                if isinstance(obj, datetime):
                    return obj.isoformat()
                raise TypeError ("Type %s not serializable" % type(obj))

            await self.cache.set(cache_key, json.dumps(serializable, default=json_serial), expire=600)

        return final_list
