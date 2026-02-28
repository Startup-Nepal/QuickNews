class SummarizerService:
    def __init__(self, model_name: str = "sshleifer/distilbart-cnn-12-6"):
        """
        Initialize the summarization service (disabled for faster startup).
        """
        self.model_name = model_name
        print(f"✓ Summarizer initialized (model loading disabled for faster startup)")

    def summarize(self, text: str, max_words: int = 60) -> str:
        """
        Summarize the given text to approximately max_words.
        Currently returns the original text as summarization is disabled.
        """
        # For now, just return the text as-is
        # TODO: Re-enable when transformers library is optimized
        return text
