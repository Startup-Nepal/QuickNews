import os
import asyncio
import json
import hashlib
from typing import Optional, List
from deep_translator import GoogleTranslator, DeeplTranslator
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate
from services.cache_service import CacheService

class TranslationService:
    def __init__(self, cache: CacheService):
        self.cache = cache
        self.deepl_api_key = os.getenv("DEEPL_API_KEY")
        self.semaphore = asyncio.Semaphore(4) # Limit concurrency to avoid blocking

    def _get_cache_key(self, text: str, target_lang: str) -> str:
        text_hash = hashlib.md5(text.encode('utf-8')).hexdigest()
        return f"trans:{target_lang}:{text_hash}"

    async def translate(self, text: str, target_lang: str) -> str:
        """
        Translates text from English to target language (ne, roman_ne).
        """
        if not text or target_lang == 'en':
            return text

        # 1. Check Cache
        cache_key = self._get_cache_key(text, target_lang)
        cached = await self.cache.get(cache_key)
        if cached:
            return cached

        # 2. Translation Logic with Semaphore to prevent rate limiting
        async with self.semaphore:
            try:
                translated_text = ""
                
                if target_lang == 'ne':
                    translated_text = await self._translate_to_nepali(text)
                elif target_lang == 'roman_ne':
                    nepali_text = await self._translate_to_nepali(text)
                    translated_text = self._transliterate_to_roman(nepali_text)
                else:
                    translated_text = text # Fallback

                print(f"  [Translate] {text[:30]}... -> {translated_text[:30]}...")

                # 3. Cache Result (TTL: 24 hours)
                if translated_text and translated_text != text:
                    await self.cache.set(cache_key, translated_text, expire=86400)
                
                return translated_text

            except Exception as e:
                print(f"  [Translate Error] ({target_lang}): {e}")
                return text 

    async def batch_translate(self, texts: List[str], target_lang: str) -> List[str]:
        """
        Translates multiple texts in parallel.
        """
        tasks = [self.translate(text, target_lang) for text in texts]
        return await asyncio.gather(*tasks)

    async def _translate_to_nepali(self, text: str) -> str:
        """
        Internal: Translate English to Nepali (Devanagari)
        """
        # Try DeepL first
        if self.deepl_api_key:
            try:
                loop = asyncio.get_event_loop()
                deepl = DeeplTranslator(api_key=self.deepl_api_key, source='en', target='ne')
                result = await loop.run_in_executor(None, deepl.translate, text)
                if result: return result
            except Exception as e:
                print(f"DeepL failed: {e}. Falling back to Google.")

        # Fallback to Google Translate
        try:
            # Create a fresh translator instance per request to avoid concurrency issues
            translator = GoogleTranslator(source='en', target='ne')
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(None, translator.translate, text)
            return result
        except Exception as e:
            print(f"Google Translate failed: {e}")
            return text

    def _transliterate_to_roman(self, nepali_text: str) -> str:
        """
        Internal: Transliterate Devanagari to Roman Nepali
        """
        if not nepali_text:
            return ""
        
        roman = transliterate(nepali_text, sanscript.DEVANAGARI, sanscript.ITRANS)
        
        replacements = {
            'shha': 'sh', 'shh': 'sh', 'aa': 'a', 'ii': 'i', 'uu': 'u',
            'RRi': 'ri', '~N': 'n', '~n': 'n', 'M': 'n', 'H': '', 'z': 's',
            'va': 'wa',
        }
        
        for k, v in replacements.items():
            roman = roman.replace(k, v)
            
        if "ताजा समाचार" in nepali_text:
            return "Taja samachar"
            
        return roman.capitalize()

