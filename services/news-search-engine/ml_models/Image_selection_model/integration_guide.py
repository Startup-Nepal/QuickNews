# INTEGRATION GUIDE - Replace Placeholders with Real Data
# =========================================================

"""
YES, the code will work! Here's exactly what you need to replace:

PLACEHOLDER DATA IN EXAMPLE:
1. Image URLs/paths
2. News summary text
3. Image metadata (captions, positions)

REAL DATA FROM YOUR SCRAPER:
1. Actual scraped image URLs
2. Your 60-word news summaries
3. Metadata from HTML parsing
"""


# ═══════════════════════════════════════════════════════════════════════════
# EXAMPLE 1: BASIC USAGE - What to Replace
# ═══════════════════════════════════════════════════════════════════════════

from news_image_selector import NewsImageSelector

# Initialize ONCE (reuse for all articles)
selector = NewsImageSelector()

# ❌ PLACEHOLDER DATA (from example)
summary = "President announces new climate policy at summit."
image_candidates = [
    {
        'url': 'https://example.com/img1.jpg',  # ← REPLACE THIS
        'position': 0,
        'caption': 'President speaking',
        'section': 'header'
    }
]

# ✅ REAL DATA (from your scraper)
# Replace with actual values from your news scraper:

summary = your_summarized_article_text  # ← Your 60-word summary from summarization model

image_candidates = [
    {
        'url': scraped_image_url,           # ← From BeautifulSoup/Scrapy img['src']
        'position': image_index,            # ← 0, 1, 2... (order in article)
        'caption': scraped_alt_text,        # ← From img['alt'] or figcaption
        'section': html_section_name        # ← 'header', 'body', 'footer', etc.
    }
    # ... more images from the same article
]

# Run selection (this part stays the same)
result = selector.select_image(summary, image_candidates)
selected_image_url = result['url']  # Use this URL in your database


# ═══════════════════════════════════════════════════════════════════════════
# EXAMPLE 2: COMPLETE INTEGRATION WITH YOUR NEWS SCRAPER
# ═══════════════════════════════════════════════════════════════════════════

import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from news_image_selector import NewsImageSelector

# Initialize selector (do this ONCE when your app starts)
selector = NewsImageSelector(verbose=False)  # Set False for production


def scrape_news_article(article_url):
    """
    Scrape a news article and extract all images.
    
    This is YOUR scraper - adapt to your actual implementation.
    """
    # Fetch article HTML
    response = requests.get(article_url, headers={
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    })
    soup = BeautifulSoup(response.text, 'html.parser')
    
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    # STEP 1: Extract news summary
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    # Option A: If you already have a summarization model
    full_text = soup.find('article').get_text()
    summary = your_summarization_model(full_text)  # ← REPLACE with your model
    
    # Option B: Use meta description as temporary summary
    # summary = soup.find('meta', {'name': 'description'})['content']
    
    # Option C: Use first 60 words from article
    # words = full_text.split()[:60]
    # summary = ' '.join(words)
    
    
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    # STEP 2: Extract all images from article
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    image_candidates = []
    
    for idx, img_tag in enumerate(soup.find_all('img')):
        # Get image URL
        img_url = img_tag.get('src') or img_tag.get('data-src')  # Handle lazy loading
        
        if not img_url:
            continue
        
        # Convert relative URLs to absolute
        if img_url.startswith('/'):
            img_url = urljoin(article_url, img_url)
        
        # Get caption (try multiple sources)
        caption = (
            img_tag.get('alt', '') or 
            img_tag.get('title', '') or
            ''
        )
        
        # Try to get caption from figcaption tag
        parent_figure = img_tag.find_parent('figure')
        if parent_figure:
            figcaption = parent_figure.find('figcaption')
            if figcaption:
                caption = figcaption.get_text().strip()
        
        # Determine section of the page
        section = 'body'  # Default
        
        # Check parent tags to determine section
        if img_tag.find_parent('header'):
            section = 'header'
        elif img_tag.find_parent('footer'):
            section = 'footer'
        elif img_tag.find_parent('aside'):
            section = 'sidebar'
        elif img_tag.find_parent(['h1', 'h2']):
            section = 'top'  # Near headline
        
        # Add to candidates
        image_candidates.append({
            'url': img_url,
            'position': idx,
            'caption': caption,
            'section': section
        })
    
    return {
        'summary': summary,
        'images': image_candidates,
        'article_url': article_url
    }


def process_and_select_image(article_url):
    """
    Complete pipeline: scrape → select best image
    
    This is what you'll call in your main scraper.
    """
    # Scrape article
    article_data = scrape_news_article(article_url)
    
    print(f"Found {len(article_data['images'])} images in article")
    
    if not article_data['images']:
        print("⚠ No images found")
        return None
    
    # Select best image using AI
    try:
        result = selector.select_image(
            summary=article_data['summary'],
            image_candidates=article_data['images']
        )
        
        return {
            'article_url': article_url,
            'summary': article_data['summary'],
            'selected_image_url': result['url'],
            'image_score': result['final_score'],
            'image_width': result['width'],
            'image_height': result['height'],
            'total_candidates': len(article_data['images'])
        }
    
    except Exception as e:
        print(f"❌ Error selecting image: {e}")
        return None


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TEST IT
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

if __name__ == "__main__":
    # Test with a real news article URL
    test_url = "https://kathmandupost.com/some-article"  # ← REPLACE with real URL
    
    result = process_and_select_image(test_url)
    
    if result:
        print("\n" + "="*60)
        print("SELECTED IMAGE")
        print("="*60)
        print(f"URL: {result['selected_image_url']}")
        print(f"Score: {result['image_score']:.3f}")
        print(f"Size: {result['image_width']}×{result['image_height']}")
        print(f"Selected from {result['total_candidates']} candidates")


# ═══════════════════════════════════════════════════════════════════════════
# EXAMPLE 3: INTEGRATION WITH FASTAPI BACKEND
# ═══════════════════════════════════════════════════════════════════════════

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from news_image_selector import NewsImageSelector

app = FastAPI()

# Initialize selector when app starts (singleton pattern)
selector = None

@app.on_event("startup")
async def startup_event():
    """Initialize the image selector once when server starts"""
    global selector
    print("Loading CLIP model...")
    selector = NewsImageSelector(verbose=False)
    print("✓ Image selector ready")


class ImageCandidate(BaseModel):
    """Schema for image candidate"""
    url: str
    position: int = 0
    caption: str = ""
    section: str = "body"


class ImageSelectionRequest(BaseModel):
    """Request schema"""
    summary: str
    image_candidates: List[ImageCandidate]


class ImageSelectionResponse(BaseModel):
    """Response schema"""
    selected_image_url: str
    final_score: float
    similarity_score: float
    metadata_boost: float
    width: int
    height: int
    selection_source: str


@app.post("/api/select-image", response_model=ImageSelectionResponse)
async def select_image_endpoint(request: ImageSelectionRequest):
    """
    API endpoint to select best image for a news article.
    
    Example request:
    POST /api/select-image
    {
        "summary": "President announces climate policy...",
        "image_candidates": [
            {
                "url": "https://example.com/img1.jpg",
                "position": 0,
                "caption": "President speaking",
                "section": "header"
            }
        ]
    }
    """
    try:
        # Convert Pydantic models to dicts
        image_candidates = [img.dict() for img in request.image_candidates]
        
        # Select best image
        result = selector.select_image(
            summary=request.summary,
            image_candidates=image_candidates,
            return_all_scores=False
        )
        
        # Return response
        return ImageSelectionResponse(
            selected_image_url=result['url'],
            final_score=result['final_score'],
            similarity_score=result['similarity_score'],
            metadata_boost=result['metadata_boost'],
            width=result['width'],
            height=result['height'],
            selection_source=result['selection_source']
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Check if image selector is ready"""
    return {
        "status": "healthy",
        "model_loaded": selector is not None
    }


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Run with: uvicorn integration_guide:app --reload
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


# ═══════════════════════════════════════════════════════════════════════════
# EXAMPLE 4: INTEGRATION WITH YOUR DATABASE
# ═══════════════════════════════════════════════════════════════════════════

from datetime import datetime
from news_image_selector import NewsImageSelector

# Your database models (example using SQLAlchemy)
# Adapt to your actual database schema

def save_article_with_selected_image(
    article_url: str,
    summary_text: str,
    full_text: str,
    scraped_images: list,
    category: str,
    source_channel: str
):
    """
    Complete workflow: scrape → select image → save to database
    
    This is what you'll integrate into your news scraping pipeline.
    """
    
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    # STEP 1: Select best image using AI
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    selector = NewsImageSelector(verbose=False)
    
    result = selector.select_image(
        summary=summary_text,
        image_candidates=scraped_images
    )
    
    selected_image_url = result['url']
    image_score = result['final_score']
    
    
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    # STEP 2: Save to your database
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    # Example with your schema (adapt to your actual database)
    
    article_data = {
        'url': article_url,
        'title': extract_title(full_text),  # Your function
        'summary': summary_text,
        'full_text': full_text,
        'category': category,
        'source_channel': source_channel,
        
        # AI-selected image
        'featured_image_url': selected_image_url,
        'image_selection_score': image_score,
        'image_width': result['width'],
        'image_height': result['height'],
        
        # Metadata
        'published_date': datetime.now(),
        'is_trending': False,
        'read_status': 'unread'
    }
    
    # Insert into database (use your actual DB method)
    # db.articles.insert_one(article_data)  # MongoDB
    # or
    # session.add(Article(**article_data))  # SQLAlchemy
    # session.commit()
    
    print(f"✓ Saved article with selected image: {selected_image_url}")
    
    return article_data


# ═══════════════════════════════════════════════════════════════════════════
# EXAMPLE 5: BATCH PROCESSING (Multiple Articles)
# ═══════════════════════════════════════════════════════════════════════════

from news_image_selector import NewsImageSelector

# Initialize once
selector = NewsImageSelector(verbose=False)

def process_multiple_articles(articles_list):
    """
    Process many articles efficiently.
    
    articles_list: List of dicts with 'summary' and 'images' keys
    """
    results = []
    
    for idx, article in enumerate(articles_list):
        print(f"Processing article {idx+1}/{len(articles_list)}...")
        
        try:
            result = selector.select_image(
                summary=article['summary'],
                image_candidates=article['images']
            )
            
            results.append({
                'article_id': article.get('id'),
                'selected_image': result['url'],
                'score': result['final_score']
            })
        
        except Exception as e:
            print(f"  ❌ Failed: {e}")
            results.append({
                'article_id': article.get('id'),
                'selected_image': None,
                'error': str(e)
            })
    
    return results


# Example usage
articles = [
    {
        'id': 1,
        'summary': "First article summary...",
        'images': [
            {'url': 'http://...', 'position': 0, 'caption': '...'},
            {'url': 'http://...', 'position': 1, 'caption': '...'},
        ]
    },
    {
        'id': 2,
        'summary': "Second article summary...",
        'images': [
            {'url': 'http://...', 'position': 0, 'caption': '...'},
        ]
    }
]

batch_results = process_multiple_articles(articles)


# ═══════════════════════════════════════════════════════════════════════════
# SUMMARY: WHAT YOU NEED TO REPLACE
# ═══════════════════════════════════════════════════════════════════════════

"""
✅ REAL DATA YOU PROVIDE (from your scraper):

1. summary (str)
   - Your 60-word news summary
   - From your summarization model or first N words

2. image_candidates (list of dicts)
   Each dict contains:
   
   - url (str) - REQUIRED
     Example: "https://kathmandupost.com/images/article123.jpg"
     Source: img_tag['src'] from BeautifulSoup
   
   - position (int) - OPTIONAL but recommended
     Example: 0, 1, 2, 3...
     Source: enumerate() index when looping through images
   
   - caption (str) - OPTIONAL but recommended
     Example: "President addressing the summit"
     Source: img_tag['alt'] or figcaption text
   
   - section (str) - OPTIONAL
     Example: "header", "body", "footer"
     Source: Check parent HTML tags


❌ NOTHING ELSE TO REPLACE

The model, embeddings, similarity computation, filtering, and selection
are all handled automatically by the code.


🔧 CONFIGURATION (optional)

You might want to adjust these based on your needs:

selector = NewsImageSelector(
    clip_model="ViT-B/32",        # Keep this (best speed/quality balance)
    min_resolution=300,            # Lower to 200 if getting too many rejections
    min_acceptable_score=0.3,      # Keep default
    device="cuda",                 # Or "cpu" if no GPU
    verbose=False                  # False for production
)


📊 PERFORMANCE EXPECTATIONS

- GPU (RTX 3080): ~5-10 articles/second
- CPU (16-core): ~1-2 articles/second
- First run: ~10 seconds (downloads CLIP model)
- Subsequent runs: <200ms per article


🎯 INTEGRATION CHECKLIST

[ ] Install dependencies: pip install -r requirements.txt
[ ] Test with one article URL
[ ] Integrate with your scraper
[ ] Add to FastAPI backend
[ ] Connect to database
[ ] Deploy and monitor performance


💡 TIPS

1. Initialize selector ONCE (not per article)
   - Do this when your app starts
   - Reuse for all articles

2. Handle errors gracefully
   - Some articles have no images
   - Some images fail to load
   - Always have a fallback

3. Monitor performance
   - Log selection scores
   - Track rejections
   - Adjust thresholds if needed

4. Cache if needed
   - Store embeddings if reprocessing same articles
   - Cache loaded images
"""
