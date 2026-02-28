from typing import List, Set
import re
from models.article import Article

class DuplicateDetector:
    """
    🚀 High-performance semantic deduplication model for news articles.
    
    Uses Character N-gram Shingling and Jaccard Similarity to detect 
    articles about the same topic with slightly different titles or sources.
    """
    def __init__(self, threshold: float = 0.45, n: int = 3):
        self.threshold = threshold
        self.n = n

    def _normalize_text(self, text: str) -> str:
        # Lowercase and remove all non-alphanumeric characters except spaces
        text = text.lower()
        text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
        return " ".join(text.split())

    def _get_shingles(self, text: str) -> Set[str]:
        text = self._normalize_text(text)
        if len(text) < self.n:
            return {text}
        # Sliding window of size n
        return {text[i:i + self.n] for i in range(len(text) - self.n + 1)}

    def calculate_similarity(self, text1: str, text2: str) -> float:
        """
        Calculates the Jaccard similarity coefficient between two strings.
        Returns a float between 0.0 and 1.0.
        """
        s1 = self._get_shingles(text1)
        s2 = self._get_shingles(text2)
        
        if not s1 or not s2:
            return 0.0
            
        intersection = len(s1.intersection(s2))
        union = len(s1.union(s2))
        
        return intersection / union

    def filter_unique_articles(self, articles: List[Article]) -> List[Article]:
        """
        Filters a list of articles, keeping only semantically unique ones.
        Prioritizes articles with higher confidence scores.
        """
        if not articles:
            return []
            
        # Sort by confidence score descending to keep the 'best' version of a story
        sorted_articles = sorted(articles, key=lambda x: getattr(x, 'confidence_score', 0), reverse=True)
        unique_list = []
        
        for candidate in sorted_articles:
            is_semantic_duplicate = False
            candidate_title = candidate.title
            
            for existing in unique_list:
                # 1. Strict URL check (fast)
                if candidate.url == existing.url:
                    is_semantic_duplicate = True
                    break
                
                # 2. Semantic Title Overlap Check
                similarity = self.calculate_similarity(candidate_title, existing.title)
                
                # If titles are too similar (e.g. "Nepal's economy rises" vs "Economy in Nepal rising")
                if similarity >= self.threshold:
                    print(f"🔍 [DuplicateDetector] Semantic Duplicate Found: \n  - Keeping: {existing.title}\n  - Filtering: {candidate.title} (Match: {similarity:.2f})")
                    is_semantic_duplicate = True
                    break
            
            if not is_semantic_duplicate:
                unique_list.append(candidate)
                
        return unique_list
