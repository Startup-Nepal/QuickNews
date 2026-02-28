"""
News Image Selection Model
===========================

Automatically selects the most representative image for a news article
using multimodal AI (CLIP) and semantic ranking.

Installation:
    pip install torch torchvision transformers pillow requests scipy numpy clip

Usage:
    from news_image_selector import NewsImageSelector
    
    selector = NewsImageSelector()
    
    result = selector.select_image(
        summary="Your news summary here...",
        image_candidates=[
            {'url': 'https://...', 'position': 0, 'caption': '...'},
            {'url': 'https://...', 'position': 1, 'caption': '...'},
        ]
    )
    
    print(f"Best image: {result['url']}")
    print(f"Score: {result['final_score']:.3f}")

Author: AI-Powered News Processing System
License: MIT
"""

from PIL import Image
import torch
import clip
import numpy as np
from typing import List, Dict, Optional, Set
from scipy.spatial.distance import cosine as scipy_cosine
import re
import requests
from io import BytesIO
import warnings

warnings.filterwarnings('ignore')


# ═══════════════════════════════════════════════════════════════════════════
# INPUT PROCESSOR
# ═══════════════════════════════════════════════════════════════════════════

class InputProcessor:
    """
    Handles input preparation for the image selection pipeline.
    Loads and validates text summaries and image candidates.
    """
    
    def __init__(self, max_text_length: int = 512):
        self.max_text_length = max_text_length
    
    def prepare_text(self, text: str) -> str:
        """
        Clean and normalize news summary text.
        
        Args:
            text: Raw or summarized article text
            
        Returns:
            Cleaned text ready for encoding
        """
        text = ' '.join(text.split())
        
        if len(text.split()) > self.max_text_length:
            words = text.split()[:self.max_text_length]
            text = ' '.join(words)
        
        return text.strip()
    
    def load_image(self, image_source: str) -> Optional[Image.Image]:
        """
        Load an image from URL or local path.
        
        Args:
            image_source: URL or file path
            
        Returns:
            PIL Image object or None if loading fails
        """
        try:
            if image_source.startswith('http'):
                response = requests.get(image_source, timeout=10)
                img = Image.open(BytesIO(response.content))
            else:
                img = Image.open(image_source)
            
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            return img
        
        except Exception as e:
            print(f"⚠ Failed to load image {image_source}: {e}")
            return None
    
    def prepare_images(self, image_candidates: List[Dict]) -> List[Dict]:
        """
        Load and prepare candidate images with metadata.
        
        Args:
            image_candidates: List of dicts with keys:
                - 'url': image URL or path (required)
                - 'position': index in article (optional, default: 0)
                - 'caption': alt text or caption (optional, default: '')
                - 'section': HTML section (optional, default: 'unknown')
                
        Returns:
            List of prepared image dicts with loaded PIL Images
        """
        prepared = []
        
        for idx, candidate in enumerate(image_candidates):
            img = self.load_image(candidate['url'])
            
            if img is not None:
                prepared.append({
                    'image': img,
                    'url': candidate['url'],
                    'position': candidate.get('position', idx),
                    'caption': candidate.get('caption', ''),
                    'section': candidate.get('section', 'unknown'),
                    'width': img.width,
                    'height': img.height
                })
        
        return prepared
    
    def process_inputs(self, summary: str, image_candidates: List[Dict]) -> Dict:
        """
        Complete input processing pipeline.
        
        Returns:
            Dict with 'text' and 'images' keys
        """
        return {
            'text': self.prepare_text(summary),
            'images': self.prepare_images(image_candidates)
        }


# ═══════════════════════════════════════════════════════════════════════════
# MULTIMODAL ENCODER (CLIP)
# ═══════════════════════════════════════════════════════════════════════════

class MultimodalEncoder:
    """
    Generates embeddings for text and images using CLIP.
    Projects both modalities into a shared semantic space.
    """
    
    def __init__(self, model_name: str = "ViT-B/32", device: str = None):
        """
        Initialize CLIP model.
        
        Args:
            model_name: CLIP variant (ViT-B/32, ViT-L/14, RN50, etc.)
            device: 'cuda' or 'cpu' (auto-detected if None)
        """
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        
        print(f"Loading CLIP model '{model_name}' on {self.device}...")
        self.model, self.preprocess = clip.load(model_name, device=self.device)
        self.model.eval()
        
        print(f"✓ CLIP model ready")
    
    def encode_text(self, text: str) -> np.ndarray:
        """
        Generate text embedding using CLIP text encoder.
        
        Args:
            text: News summary or article text
            
        Returns:
            Normalized embedding vector (512 or 768-dim)
        """
        with torch.no_grad():
            text_tokens = clip.tokenize([text]).to(self.device)
            text_features = self.model.encode_text(text_tokens)
            text_features = text_features / text_features.norm(dim=-1, keepdim=True)
            embedding = text_features.cpu().numpy()[0]
        
        return embedding
    
    def encode_image(self, image: Image.Image) -> np.ndarray:
        """
        Generate image embedding using CLIP image encoder.
        
        Args:
            image: PIL Image object
            
        Returns:
            Normalized embedding vector
        """
        with torch.no_grad():
            image_tensor = self.preprocess(image).unsqueeze(0).to(self.device)
            image_features = self.model.encode_image(image_tensor)
            image_features = image_features / image_features.norm(dim=-1, keepdim=True)
            embedding = image_features.cpu().numpy()[0]
        
        return embedding
    
    def encode_images_batch(self, images: List[Image.Image]) -> np.ndarray:
        """
        Efficiently encode multiple images in a batch.
        
        Args:
            images: List of PIL Image objects
            
        Returns:
            Array of shape (N, embedding_dim)
        """
        with torch.no_grad():
            image_tensors = torch.stack([
                self.preprocess(img) for img in images
            ]).to(self.device)
            
            image_features = self.model.encode_image(image_tensors)
            image_features = image_features / image_features.norm(dim=-1, keepdim=True)
            embeddings = image_features.cpu().numpy()
        
        return embeddings


# ═══════════════════════════════════════════════════════════════════════════
# SIMILARITY SCORER
# ═══════════════════════════════════════════════════════════════════════════

class SimilarityScorer:
    """
    Computes semantic similarity between text and image embeddings
    using cosine similarity.
    """
    
    @staticmethod
    def cosine_similarity(vec1: np.ndarray, vec2: np.ndarray) -> float:
        """
        Compute cosine similarity between two vectors.
        
        Returns:
            Similarity score in range [-1, 1]
        """
        similarity = 1 - scipy_cosine(vec1, vec2)
        return similarity
    
    @staticmethod
    def compute_similarities(
        text_embedding: np.ndarray,
        image_embeddings: np.ndarray
    ) -> np.ndarray:
        """
        Compute similarities between one text and multiple images.
        
        Args:
            text_embedding: Shape (D,) - single text vector
            image_embeddings: Shape (N, D) - N image vectors
            
        Returns:
            Array of N similarity scores
        """
        similarities = image_embeddings @ text_embedding
        return similarities
    
    def rank_images(
        self,
        text_embedding: np.ndarray,
        image_data: List[Dict]
    ) -> List[Dict]:
        """
        Rank images by semantic similarity to text.
        
        Args:
            text_embedding: Text summary embedding
            image_data: List of dicts with 'embedding' and metadata
            
        Returns:
            Same list with added 'similarity_score' key, sorted descending
        """
        image_embeddings = np.stack([img['embedding'] for img in image_data])
        similarities = self.compute_similarities(text_embedding, image_embeddings)
        
        for img, score in zip(image_data, similarities):
            img['similarity_score'] = float(score)
        
        ranked = sorted(image_data, key=lambda x: x['similarity_score'], reverse=True)
        
        return ranked


# ═══════════════════════════════════════════════════════════════════════════==============================
# IMAGE FILTER
# ═══════════════════════════════════════════════════════════════════════════==============================

class ImageFilter:
    """
    Applies rule-based filtering to reject unsuitable images
    (logos, ads, profile photos, low-quality images).
    """
    
    def __init__(
        self,
        min_width: int = 300,
        min_height: int = 300,
        min_aspect: float = 0.5,
        max_aspect: float = 2.0
    ):
        self.min_width = min_width
        self.min_height = min_height
        self.min_aspect = min_aspect
        self.max_aspect = max_aspect
    
    def check_resolution(self, image_data: Dict) -> bool:
        """Reject images with insufficient resolution."""
        width = image_data['width']
        height = image_data['height']
        
        if width < self.min_width or height < self.min_height:
            image_data['rejection_reason'] = f"Low resolution: {width}*{height}"
            return False
        
        return True
    
    def check_aspect_ratio(self, image_data: Dict) -> bool:
        """Reject images with extreme aspect ratios."""
        width = image_data['width']
        height = image_data['height']
        aspect = width / height
        
        if aspect < self.min_aspect or aspect > self.max_aspect:
            image_data['rejection_reason'] = f"Extreme aspect ratio: {aspect:.2f}"
            return False
        
        return True
    
    def is_likely_logo(self, image_data: Dict) -> bool:
        """Heuristic logo detection."""
        width = image_data['width']
        height = image_data['height']
        url = image_data.get('url', '').lower()
        section = image_data.get('section', '').lower()
        
        # Small square images
        if width <= 150 and height <= 150 and abs(width - height) < 20:
            return True
        
        # URL contains logo keywords
        logo_keywords = ['logo', 'icon', 'favicon', 'brand', 'badge']
        if any(keyword in url for keyword in logo_keywords):
            return True
        
        # Small images in header/footer
        if section in ['header', 'footer', 'sidebar']:
            if width <= 200 and height <= 200:
                return True
        
        return False
    
    def is_likely_profile(self, image_data: Dict) -> bool:
        """Detect profile photos (headshots)."""
        width = image_data['width']
        height = image_data['height']
        url = image_data.get('url', '').lower()
        caption = image_data.get('caption', '').lower()
        aspect = width / height
        
        # Check URL/caption keywords
        profile_keywords = ['author', 'profile', 'avatar', 'headshot', 'byline']
        if any(keyword in url or keyword in caption for keyword in profile_keywords):
            return True
        
        # Small square images
        if 100 <= width <= 400 and 100 <= height <= 400 and 0.8 <= aspect <= 1.2:
            return True
        
        return False
    
    def is_likely_advertisement(self, image_data: Dict) -> bool:
        """Detect advertisements."""
        width = image_data['width']
        height = image_data['height']
        url = image_data.get('url', '').lower()
        
        # Standard ad banner sizes
        ad_sizes = [
            (728, 90), (300, 250), (160, 600), (320, 50)
        ]
        
        for ad_w, ad_h in ad_sizes:
            if abs(width - ad_w) < 10 and abs(height - ad_h) < 10:
                return True
        
        # URL keywords
        ad_keywords = ['ad', 'advertisement', 'sponsor', 'promo', 'banner']
        if any(keyword in url for keyword in ad_keywords):
            return True
        
        return False
    
    def filter_images(self, image_data_list: List[Dict]) -> List[Dict]:
        """
        Apply all filtering rules to a list of images.
        
        Returns:
            Filtered list with only suitable images
        """
        filtered = []
        
        for img_data in image_data_list:
            # Metadata checks
            if not self.check_resolution(img_data):
                continue
            
            if not self.check_aspect_ratio(img_data):
                continue
            
            # Content-based detection
            if self.is_likely_logo(img_data):
                img_data['rejection_reason'] = "Detected as logo"
                continue
            
            if self.is_likely_profile(img_data):
                img_data['rejection_reason'] = "Detected as profile photo"
                continue
            
            if self.is_likely_advertisement(img_data):
                img_data['rejection_reason'] = "Detected as advertisement"
                continue
            
            # Passed all filters
            img_data['passed_filters'] = True
            filtered.append(img_data)
        
        return filtered


# ═══════════════════════════════════════════════════════════════════════════
# METADATA BOOSTER
# ═══════════════════════════════════════════════════════════════════════════

class MetadataBooster:
    """
    Enhances similarity scores using structural and contextual metadata
    (position, caption, section).
    """
    
    def __init__(
        self,
        position_boost: float = 0.05,
        caption_boost: float = 0.03,
        section_boost: float = 0.02,
        min_keyword_matches: int = 2
    ):
        self.position_boost = position_boost
        self.caption_boost = caption_boost
        self.section_boost = section_boost
        self.min_keyword_matches = min_keyword_matches
    
    @staticmethod
    def extract_keywords(text: str) -> Set[str]:
        """Extract meaningful keywords from text."""
        stopwords = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
            'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these',
            'those', 'it', 'its', 'their', 'them'
        }
        
        words = re.findall(r'\b\w+\b', text.lower())
        
        keywords = {
            word for word in words
            if word not in stopwords and len(word) > 3
        }
        
        return keywords
    
    def calculate_position_boost(self, image_data: Dict) -> float:
        """Boost first image (featured/hero image)."""
        position = image_data.get('position', 999)
        
        if position == 0:
            return self.position_boost
        
        return 0.0
    
    def calculate_caption_boost(
        self,
        image_data: Dict,
        summary_keywords: Set[str]
    ) -> float:
        """Boost if image caption shares keywords with summary."""
        caption = image_data.get('caption', '')
        
        if not caption:
            return 0.0
        
        caption_keywords = self.extract_keywords(caption)
        overlap = summary_keywords & caption_keywords
        
        if len(overlap) >= self.min_keyword_matches:
            return self.caption_boost
        
        return 0.0
    
    def calculate_section_boost(self, image_data: Dict) -> float:
        """Boost images in prominent sections."""
        section = image_data.get('section', '').lower()
        prominent_sections = ['header', 'top', 'hero', 'featured']
        
        if section in prominent_sections:
            return self.section_boost
        
        return 0.0
    
    def apply_boosts(
        self,
        image_data_list: List[Dict],
        summary: str
    ) -> List[Dict]:
        """
        Apply all metadata boosts to image scores.
        
        Returns:
            Same list with added 'metadata_boost' and 'final_score' keys
        """
        summary_keywords = self.extract_keywords(summary)
        
        for img_data in image_data_list:
            pos_boost = self.calculate_position_boost(img_data)
            cap_boost = self.calculate_caption_boost(img_data, summary_keywords)
            sec_boost = self.calculate_section_boost(img_data)
            
            total_boost = pos_boost + cap_boost + sec_boost
            base_score = img_data['similarity_score']
            final_score = base_score + total_boost
            
            img_data['metadata_boost'] = total_boost
            img_data['boost_breakdown'] = {
                'position': pos_boost,
                'caption': cap_boost,
                'section': sec_boost
            }
            img_data['final_score'] = final_score
        
        return image_data_list


# ═══════════════════════════════════════════════════════════════════════════
# IMAGE SELECTOR
# ═══════════════════════════════════════════════════════════════════════════

class ImageSelector:
    """
    Performs final image selection from ranked candidates.
    """
    
    def __init__(self, min_acceptable_score: float = 0.3):
        self.min_acceptable_score = min_acceptable_score
    
    def select_best_image(
        self,
        image_data_list: List[Dict],
        fallback_enabled: bool = True
    ) -> Optional[Dict]:
        """
        Select the single best image from ranked candidates.
        
        Returns:
            Selected image dict, or None if no valid candidates
        """
        if not image_data_list:
            return None
        
        sorted_images = sorted(
            image_data_list,
            key=lambda x: (x['final_score'], -x.get('position', 999)),
            reverse=True
        )
        
        best_image = sorted_images[0]
        
        if best_image['final_score'] < self.min_acceptable_score:
            if fallback_enabled:
                print(f"⚠ Warning: Best score {best_image['final_score']:.3f} "
                      f"below threshold {self.min_acceptable_score}")
                print("  → Using anyway (no better option)")
            else:
                return None
        
        return best_image
    
    def select_with_fallback(
        self,
        filtered_images: List[Dict],
        all_images: List[Dict]
    ) -> Dict:
        """
        Robust selection with fallback to pre-filter candidates.
        """
        if filtered_images:
            selected = self.select_best_image(filtered_images)
            if selected:
                selected['selection_source'] = 'filtered'
                return selected
        
        print("⚠ Warning: No images passed filters, using fallback")
        selected = self.select_best_image(all_images, fallback_enabled=True)
        selected['selection_source'] = 'fallback'
        return selected
    
    def get_selection_explanation(self, selected_image: Dict) -> str:
        """Generate human-readable explanation."""
        explanation = f"Selected Image: {selected_image.get('url', 'unknown')}\n"
        explanation += f"Final Score: {selected_image.get('final_score', 0):.3f}\n"
        explanation += f"  - Similarity: {selected_image.get('similarity_score', 0):.3f}\n"
        explanation += f"  - Metadata Boost: {selected_image.get('metadata_boost', 0):.3f}\n"
        
        boost_breakdown = selected_image.get('boost_breakdown', {})
        if boost_breakdown:
            explanation += f"    • Position: +{boost_breakdown.get('position', 0):.3f}\n"
            explanation += f"    • Caption: +{boost_breakdown.get('caption', 0):.3f}\n"
            explanation += f"    • Section: +{boost_breakdown.get('section', 0):.3f}\n"
        
        explanation += f"Selection Source: {selected_image.get('selection_source', 'primary')}\n"
        
        return explanation


# ═══════════════════════════════════════════════════════════════════════════
# MAIN PIPELINE
# ═══════════════════════════════════════════════════════════════════════════

class NewsImageSelector:
    """
    End-to-end pipeline for automatic news image selection.
    
    Example:
        selector = NewsImageSelector()
        
        result = selector.select_image(
            summary="President announces climate policy...",
            image_candidates=[
                {'url': 'https://...', 'position': 0, 'caption': '...'},
                {'url': 'https://...', 'position': 1, 'caption': '...'},
            ]
        )
        
        print(f"Best image: {result['url']}")
        print(f"Score: {result['final_score']:.3f}")
    """
    
    def __init__(
        self,
        clip_model: str = "ViT-B/32",
        min_resolution: int = 300,
        min_acceptable_score: float = 0.3,
        device: str = None,
        verbose: bool = True
    ):
        """
        Initialize the complete pipeline.
        
        Args:
            clip_model: CLIP model variant (ViT-B/32, ViT-L/14, RN50)
            min_resolution: Minimum image width/height in pixels
            min_acceptable_score: Threshold for quality check
            device: 'cuda' or 'cpu' (auto-detected if None)
            verbose: Print progress messages
        """
        self.verbose = verbose
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        
        # Initialize pipeline components
        self.input_processor = InputProcessor()
        self.encoder = MultimodalEncoder(clip_model, self.device)
        self.scorer = SimilarityScorer()
        self.filter = ImageFilter(min_width=min_resolution, min_height=min_resolution)
        self.booster = MetadataBooster()
        self.selector = ImageSelector(min_acceptable_score)
        
        if self.verbose:
            print("✓ News Image Selector initialized\n")
    
    def select_image(
        self,
        summary: str,
        image_candidates: List[Dict],
        return_all_scores: bool = False
    ) -> Dict:
        """
        Complete pipeline: select best image for news article.
        
        Args:
            summary: News article summary (~60 words)
            image_candidates: List of dicts with:
                - 'url': Image URL or local path (required)
                - 'position': Index in article (optional, default: 0)
                - 'caption': Alt text or caption (optional, default: '')
                - 'section': HTML section (optional, default: 'unknown')
            return_all_scores: If True, include full ranking in result
            
        Returns:
            Dict with selected image data, scores, and metadata:
                - url: Selected image URL
                - final_score: Combined similarity + metadata score
                - similarity_score: Base semantic similarity
                - metadata_boost: Bonus from position/caption/section
                - boost_breakdown: Individual boost components
                - width, height: Image dimensions
                - selection_source: 'filtered' or 'fallback'
                - all_rankings: (optional) Full ranking if return_all_scores=True
        """
        if self.verbose:
            print(f"{'='*60}")
            print("NEWS IMAGE SELECTION PIPELINE")
            print(f"{'='*60}\n")
        
        # ── STEP 1: Input Processing ──
        if self.verbose:
            print("[1/6] Processing inputs...")
        
        processed = self.input_processor.process_inputs(summary, image_candidates)
        text = processed['text']
        images_data = processed['images']
        
        if self.verbose:
            print(f"  ✓ Text: {len(text)} chars")
            print(f"  ✓ Images: {len(images_data)} candidates loaded\n")
        
        if not images_data:
            raise ValueError("No valid images found in candidates")
        
        # ── STEP 2: Generate Embeddings ──
        if self.verbose:
            print("[2/6] Generating embeddings...")
        
        text_embedding = self.encoder.encode_text(text)
        
        images = [img_data['image'] for img_data in images_data]
        image_embeddings = self.encoder.encode_images_batch(images)
        
        for img_data, img_emb in zip(images_data, image_embeddings):
            img_data['embedding'] = img_emb
        
        if self.verbose:
            print(f"  ✓ Embeddings generated ({text_embedding.shape[0]}-dim)\n")
        
        # ── STEP 3: Compute Similarities ──
        if self.verbose:
            print("[3/6] Computing semantic similarities...")
        
        ranked = self.scorer.rank_images(text_embedding, images_data)
        
        if self.verbose:
            print("  Top 3 similarity scores:")
            for i, img in enumerate(ranked[:3]):
                print(f"    {i+1}. {img['similarity_score']:.3f}")
            print()
        
        # ── STEP 4: Apply Filters ──
        if self.verbose:
            print("[4/6] Applying filters...")
        
        filtered = self.filter.filter_images(ranked)
        rejected = len(ranked) - len(filtered)
        
        if self.verbose:
            print(f"  ✓ Passed: {len(filtered)}, Rejected: {rejected}\n")
        
        # ── STEP 5: Apply Metadata Boosts ──
        if self.verbose:
            print("[5/6] Applying metadata boosts...")
        
        boosted = self.booster.apply_boosts(filtered if filtered else ranked, text)
        
        if self.verbose:
            sorted_boosted = sorted(boosted, key=lambda x: x['final_score'], reverse=True)
            print("  Top 3 final scores:")
            for i, img in enumerate(sorted_boosted[:3]):
                sim = img['similarity_score']
                boost = img['metadata_boost']
                final = img['final_score']
                print(f"    {i+1}. {final:.3f} (sim: {sim:.3f} + boost: {boost:.3f})")
            print()
        
        # ── STEP 6: Select Best Image ──
        if self.verbose:
            print("[6/6] Selecting best image...\n")
        
        selected = self.selector.select_with_fallback(
            filtered_images=boosted if filtered else [],
            all_images=boosted
        )
        
        if self.verbose:
            print(f"{'-'*60}")
            print("SELECTION RESULT")
            print(f"{'-'*60}")
            print(self.selector.get_selection_explanation(selected))
            print(f"{'='*60}\n")
        
        if return_all_scores:
            selected['all_rankings'] = sorted(boosted, key=lambda x: x['final_score'], reverse=True)
        
        return selected


# ═══════════════════════════════════════════════════════════════════════════
# USAGE EXAMPLE
# ═══════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    """
    Example usage of the News Image Selector
    """
    
    # Initialize the selector
    selector = NewsImageSelector(
        clip_model="ViT-B/32",      # Use ViT-B/32 for balance of speed/quality
        min_resolution=100,          # Reject images smaller than 300x300
        min_acceptable_score=0.3,    # Warn if best score is below 0.3
        verbose=True                 # Print progress messages
    )
    
    # Example news summary
    summary = """
    President announces sweeping climate policy reform at international summit.
    New emission targets set for 2030, with focus on renewable energy transition.
    """
    
    # Example image candidates
    # In production, these would be scraped from the article HTML
image_candidates = [
    {
        'url': '/Users/bheshu/Desktop/Image_selection_model/images/PieChart.png',
        'position': 0,
        'caption': 'Chart showing emission targets',
        'section': 'body'
    },
    {
        'url' : '/Users/bheshu/Desktop/Image_selection_model/images/presidentPhoto.jpg',
        'position': 1,
        'caption': 'President speaking at climate summit',
        'section': 'header'
    },
    {
        'url': '/Users/bheshu/Desktop/Image_selection_model/images/image2.png',
        'position': 2,
        'caption': 'Earth globe animation',
        'section': 'body'
    }
]
    
    # Run the selection pipeline
try:
        result = selector.select_image(
            summary=summary,
            image_candidates=image_candidates,
            return_all_scores=False  # Set True to get full ranking
        )
        
        # Access results
        print("\n" + "="*60)
        print("FINAL OUTPUT")
        print("="*60)
        print(f"Selected Image URL: {result['url']}")
        print(f"Final Score: {result['final_score']:.3f}")
        print(f"Base Similarity: {result['similarity_score']:.3f}")
        print(f"Metadata Boost: {result['metadata_boost']:.3f}")
        print(f"Image Size: {result['width']}×{result['height']}")
        print(f"Selection Source: {result['selection_source']}")
        
except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
