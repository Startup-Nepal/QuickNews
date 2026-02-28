# News Image Selector - Quick Start Guide

Automatically select the best representative image for news articles using AI.

## Installation

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

Or install manually:
```bash
pip install torch torchvision transformers pillow requests scipy numpy
pip install git+https://github.com/openai/CLIP.git
```

### 2. Verify Installation

```bash
python -c "import torch; import clip; print('✓ All dependencies installed')"
```

## Basic Usage

### Quick Example

```python
from news_image_selector import NewsImageSelector

# Initialize (loads CLIP model - takes ~10 seconds first time)
selector = NewsImageSelector()

# Prepare your data
summary = "President announces new climate policy at international summit."

image_candidates = [
    {
        'url': 'https://example.com/image1.jpg',  # Can be URL or local path
        'position': 0,                             # 0 = first image in article
        'caption': 'President at podium',          # Optional
        'section': 'header'                        # Optional
    },
    {
        'url': 'https://example.com/image2.jpg',
        'position': 1,
        'caption': 'Climate chart',
        'section': 'body'
    }
]

# Run selection
result = selector.select_image(summary, image_candidates)

# Get results
print(f"Best image: {result['url']}")
print(f"Score: {result['final_score']:.3f}")
```

## Integration with Your News Scraper

### Step 1: Extract Images from Article

```python
def extract_images_from_article(article_html, article_url):
    """
    Extract all images from scraped article HTML.
    Returns list of image candidates.
    """
    from bs4 import BeautifulSoup
    
    soup = BeautifulSoup(article_html, 'html.parser')
    images = []
    
    for idx, img_tag in enumerate(soup.find_all('img')):
        img_url = img_tag.get('src', '')
        
        # Convert relative URLs to absolute
        if img_url.startswith('/'):
            from urllib.parse import urljoin
            img_url = urljoin(article_url, img_url)
        
        # Determine section
        section = 'body'
        parent = img_tag.find_parent(['header', 'footer', 'aside', 'nav'])
        if parent:
            section = parent.name
        
        images.append({
            'url': img_url,
            'position': idx,
            'caption': img_tag.get('alt', ''),
            'section': section
        })
    
    return images
```

### Step 2: Complete Pipeline

```python
from news_image_selector import NewsImageSelector

# Initialize once (reuse for multiple articles)
selector = NewsImageSelector(verbose=False)  # Set False for production

def process_news_article(article_html, article_url, summary_text):
    """
    Complete pipeline: scrape → select → save
    """
    # Extract image candidates
    image_candidates = extract_images_from_article(article_html, article_url)
    
    if not image_candidates:
        print("No images found in article")
        return None
    
    # Select best image
    try:
        result = selector.select_image(
            summary=summary_text,
            image_candidates=image_candidates
        )
        
        return {
            'selected_image_url': result['url'],
            'confidence_score': result['final_score'],
            'image_width': result['width'],
            'image_height': result['height']
        }
    
    except Exception as e:
        print(f"Error selecting image: {e}")
        return None

# Usage
article_data = process_news_article(
    article_html="<html>...</html>",
    article_url="https://example.com/article",
    summary_text="Your 60-word summary here..."
)

print(article_data)
```

## API Reference

### NewsImageSelector

**Constructor Parameters:**
- `clip_model` (str): CLIP model variant. Options:
  - `"ViT-B/32"` - Fast, 512-dim embeddings (recommended)
  - `"ViT-L/14"` - Better quality, slower, 768-dim
  - `"RN50"` - ResNet-based, 1024-dim
- `min_resolution` (int): Reject images smaller than this (default: 300)
- `min_acceptable_score` (float): Quality threshold (default: 0.3)
- `device` (str): "cuda" or "cpu" (auto-detected)
- `verbose` (bool): Print progress messages (default: True)

**Method: select_image()**

**Arguments:**
- `summary` (str): News summary text (~60 words)
- `image_candidates` (List[Dict]): Image candidates with:
  - `url` (required): Image URL or local path
  - `position` (optional): Index in article (0, 1, 2...)
  - `caption` (optional): Alt text or caption
  - `section` (optional): HTML section ("header", "body", etc.)
- `return_all_scores` (bool): Include full ranking (default: False)

**Returns:**
Dict with:
- `url`: Selected image URL
- `final_score`: Combined score (0.0-1.0+)
- `similarity_score`: Semantic similarity (0.0-1.0)
- `metadata_boost`: Bonus from metadata (0.0-0.1)
- `boost_breakdown`: Individual boost components
- `width`, `height`: Image dimensions
- `selection_source`: "filtered" or "fallback"

## Performance Optimization

### For Production (High Volume)

```python
# 1. Use GPU if available
import torch
device = "cuda" if torch.cuda.is_available() else "cpu"
selector = NewsImageSelector(device=device, verbose=False)

# 2. Batch processing
def process_multiple_articles(articles):
    results = []
    for article in articles:
        result = selector.select_image(
            summary=article['summary'],
            image_candidates=article['images']
        )
        results.append(result)
    return results

# 3. Cache loaded images (if processing same article multiple times)
# The model automatically handles this internally
```

### Expected Performance

- **GPU (NVIDIA RTX 3080)**: ~5-10 articles/second
- **CPU (16-core)**: ~1-2 articles/second
- **Memory**: ~400MB (model) + ~50MB per batch

## Troubleshooting

### Issue: "No valid images found"
**Solution**: Check that image URLs are accessible and images can be loaded

### Issue: "All images rejected by filters"
**Solution**: Lower `min_resolution` or check image quality
```python
selector = NewsImageSelector(min_resolution=200)  # Lower threshold
```

### Issue: CUDA out of memory
**Solution**: Use CPU or smaller model
```python
selector = NewsImageSelector(device="cpu")  # Force CPU
# Or use smaller model:
selector = NewsImageSelector(clip_model="ViT-B/32")  # Smallest model
```

### Issue: Slow on first run
**Solution**: This is normal - CLIP model is being downloaded (~350MB)
Subsequent runs will be much faster.

## Advanced Configuration

### Custom Filtering Rules

```python
from news_image_selector import NewsImageSelector, ImageFilter

# Create custom filter
custom_filter = ImageFilter(
    min_width=400,      # Stricter resolution
    min_height=400,
    min_aspect=0.6,     # Narrower aspect ratio range
    max_aspect=1.8
)

# Initialize selector with custom filter
selector = NewsImageSelector()
selector.filter = custom_filter  # Replace default filter
```

### Custom Metadata Boosts

```python
from news_image_selector import MetadataBooster

# Create custom booster
custom_booster = MetadataBooster(
    position_boost=0.08,     # Stronger first-image preference
    caption_boost=0.05,      # Higher caption bonus
    section_boost=0.03,
    min_keyword_matches=1    # Lower keyword threshold
)

selector = NewsImageSelector()
selector.booster = custom_booster
```

## Complete Example: News Processing Pipeline

```python
from news_image_selector import NewsImageSelector
import requests
from bs4 import BeautifulSoup

# Initialize once
selector = NewsImageSelector(verbose=False)

def scrape_and_select(article_url):
    """
    Complete pipeline: fetch article → extract images → select best
    """
    # 1. Fetch article
    response = requests.get(article_url)
    soup = BeautifulSoup(response.text, 'html.parser')
    
    # 2. Extract summary (example - adjust to your scraper)
    summary = soup.find('meta', {'name': 'description'})['content']
    
    # 3. Extract images
    images = []
    for idx, img in enumerate(soup.find_all('img')):
        images.append({
            'url': img['src'],
            'position': idx,
            'caption': img.get('alt', ''),
            'section': 'body'
        })
    
    # 4. Select best image
    result = selector.select_image(summary, images)
    
    return {
        'article_url': article_url,
        'summary': summary,
        'selected_image': result['url'],
        'score': result['final_score']
    }

# Process article
data = scrape_and_select('https://example.com/news/article')
print(data)
```

## Support

For issues or questions:
1. Check this README first
2. Review the full documentation PDF
3. Examine the code comments in `news_image_selector.py`

## License

MIT License - See code file for details
