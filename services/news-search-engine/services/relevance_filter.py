import re
from typing import List, Tuple
from models.article import Article

# List of Nepal-related keywords for strict filtering
NEPAL_KEYWORDS = {
    "nepal", "kathmandu", "pokhara", "lalitpur", "bhaktapur", "biratnagar",
    "mustang", "everest", "himalayas",
    "madhesi", "gurkha", "bagmati", "gandaki", "sherpa", "nepalese",
    "nepse", "terai", "khas", "buddha", "lumbini"
}

# Verified Nepal publishers to boost confidence
NEPAL_PUBLISHERS = {
    "kathmandu post", "my republica", "the himalayan times", "onlinekhabar", 
    "ratopati", "setopati", "nepalnews", "annapurna post", "nepal"
}

class RelevanceFilter:
    @staticmethod
    def calculate_score(article: Article) -> Tuple[float, List[str]]:
        score = 0.0
        matched = []
        
        # Comprehensive content check
        title_lower = article.title.lower()
        summary_lower = article.summary.lower()
        content_to_check = (title_lower + " " + summary_lower).lower()
        
        # Layer 1: Keyword Check
        for kw in NEPAL_KEYWORDS:
            if re.search(rf"\b{kw}\b", content_to_check):
                matched.append(kw)
                # Weighted matching: Title matches are worth more
                if kw in title_lower:
                    score += 0.4
                else:
                    score += 0.2
        
        # Layer 2: Source Validation
        source_name = article.source.lower()
        if any(pub in source_name for pub in NEPAL_PUBLISHERS):
            score += 0.3
            matched.append("trusted_source")
        
        # Layer 3: Geographic/Specific Match (Explicit "Nepal")
        if "nepal" in title_lower or "nepal" in source_name:
            score += 0.2
        
        # Normalize score to 0.0 - 1.0 (clamped at 1.0)
        final_score = min(score, 1.0)
        
        return final_score, list(set(matched))

    @staticmethod
    def is_relevant(article: Article, min_score: float = 0.2) -> bool:
        """
        Production gatekeeper: Only allow articles that exceed a threshold.
        Lowered to 0.2 to allow more candidate matches during on-demand search.
        """
        score, keywords = RelevanceFilter.calculate_score(article)
        article.confidence_score = round(score, 2)
        article.matched_keywords = keywords
        return score >= min_score
