from abc import ABC, abstractmethod
from typing import List
from models.article import Article
import httpx

class BaseNewsClient(ABC):
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.client = httpx.AsyncClient(timeout=10.0)

    @abstractmethod
    async def search(self, query: str, limit: int = 10) -> List[Article]:
        pass

    async def close(self):
        await self.client.aclose()
