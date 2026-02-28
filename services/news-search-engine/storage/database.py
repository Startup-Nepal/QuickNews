import os
import motor.motor_asyncio

class DatabaseClient:
    """
    Production storage strategy: 
    Only persist high-confidence articles or trending analytics.
    Avoids database bloat by not indexing everything.
    """
    def __init__(self):
        self.client = motor.motor_asyncio.AsyncIOMotorClient(
            os.getenv("MONGODB_URI", "mongodb://localhost:27017")
        )
        self.db = self.client.news_engine

    async def save_article(self, article_dict: dict):
        if article_dict.get("confidence_score", 0) > 0.8:
            await self.db.articles.update_one(
                {"url": article_dict["url"]},
                {"$set": article_dict},
                upsert=True
            )

    async def track_query(self, query: str):
        await self.db.analytics.update_one(
            {"query": query},
            {"$inc": {"count": 1}, "$set": {"last_searched": datetime.utcnow()}},
            upsert=True
        )
