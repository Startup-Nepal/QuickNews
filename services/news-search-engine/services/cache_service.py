from typing import Optional
import redis.asyncio as redis

class CacheService:
    def __init__(self, host: str = 'localhost', port: int = 6379):
        self.redis = redis.Redis(host=host, port=port, decode_responses=True)

    async def get(self, key: str) -> Optional[str]:
        return await self.redis.get(key)

    async def set(self, key: str, value: str, expire: int = 600):
        await self.redis.set(key, value, ex=expire)

    async def close(self):
        await self.redis.close()
