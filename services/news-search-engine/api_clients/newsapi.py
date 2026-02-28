from typing import List
from api_clients.base import BaseNewsClient
from models.article import Article
from datetime import datetime
import uuid

class NewsAPIClient(BaseNewsClient):
    async def search(self, query: str, limit: int = 10) -> List[Article]:
        params = {
            "q": query,
            "apiKey": self.api_key,
            "pageSize": limit,
            "language": "en",
            "sortBy": "publishedAt"
        }
        
        try:
            response = await self.client.get("https://newsapi.org/v2/everything", params=params)
            response.raise_for_status()
            data = response.json()
            
            articles = []
            import hashlib
            for item in data.get("articles", []):
                url = item["url"]
                stable_id = hashlib.md5(url.encode()).hexdigest()
                articles.append(Article(
                    id=stable_id,
                    title=item["title"] or "",
                    summary=item["description"] or "",
                    source=item["source"]["name"],
                    url=url,
                    image_url=item.get("urlToImage"),
                    published_at=datetime.fromisoformat(item["publishedAt"].replace("Z", "+00:00"))
                ))
            return articles
        except Exception as e:
            print(f"NewsAPI error: {e}")
            return []
