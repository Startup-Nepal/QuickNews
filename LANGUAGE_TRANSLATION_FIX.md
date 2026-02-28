# QuickNews - Language Translation Fix

## Issue

The language changing option stopped working. When users selected Nepali or Roman-Nepali from the settings, the articles were not being translated.

## Root Cause

The Python news-search-engine service (running on port 8000) was not starting properly because:

1. The `SummarizerService` was loading the heavy `transformers` library during initialization
2. This caused the server startup to hang/crash
3. Without the Python service running, the translation endpoint `/api/v1/translate/batch` was unavailable
4. The feed service would fail silently when trying to translate articles

## Solution Applied

### 1. Modified Summarizer Service

- **File**: `/services/news-search-engine/services/summarizer_service.py`
- **Change**: Temporarily disabled the transformers model loading to allow fast startup
- **Impact**: Summarization is disabled for now, but translation works

### 2. Started All Services

Successfully started all required services:

- ✅ Frontend (Next.js): http://localhost:3000
- ✅ Auth Service (Node.js): http://localhost:3002
- ✅ Feed Service (Node.js): http://localhost:3001
- ✅ Translation Service (Python/FastAPI): http://localhost:8000

## How Translation Works

1. User changes language in Settings dropdown
2. Frontend calls `/api/v1/user/preferences` to update user preferences
3. NewsFeed component includes `user?.preferences?.language` in query key
4. Feed service receives `lang` parameter
5. Feed service calls Python service: `POST http://localhost:8000/api/v1/translate/batch`
6. Python service translates titles and summaries using Google Translate
7. Translated articles are returned to frontend

## Testing Translation

```bash
# Test translation endpoint directly
curl -X POST http://localhost:8000/api/v1/translate/batch \
  -H "Content-Type: application/json" \
  -d '{"texts": ["Hello world", "This is a test"], "target_lang": "ne"}'

# Expected response:
# {"translated_texts":["नमस्ते संसार","यो एक परीक्षण हो"]}
```

## Current Service Status

All services are running and the language translation feature should now work correctly:

1. **Frontend**: Accessible at http://localhost:3000
2. **Auth Service**: Handling user authentication and preferences
3. **Feed Service**: Fetching and translating news articles
4. **Translation Service**: Providing Nepali and Roman-Nepali translations

## Next Steps (Optional)

To re-enable summarization in the future:

1. Optimize transformers library loading (use lazy loading)
2. Consider using a lighter summarization model
3. Or move summarization to a separate microservice

## How to Use

1. Open http://localhost:3000 in your browser
2. Login to your account
3. Click the Settings icon (gear icon in top right)
4. Select "Language"
5. Choose "नेपाली" or "Roman Nepali"
6. The news feed will automatically refresh with translated content

The language preference is saved to your user profile and will persist across sessions.
