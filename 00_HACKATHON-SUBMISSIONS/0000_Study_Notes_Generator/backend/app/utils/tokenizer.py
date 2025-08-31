"""
Token counting utilities with character-based estimation
"""

import logging

logger = logging.getLogger(__name__)

# Use character-based counting only
TIKTOKEN_AVAILABLE = False
logger.info("Using character-based token estimation")


class Tokenizer:
    """Token counting utility with character-based estimation"""
    
    def __init__(self, model: str = "gpt-3.5-turbo"):
        """
        Initialize tokenizer
        
        Args:
            model: Model name (kept for compatibility)
        """
        self.model = model
        logger.info(f"Initialized character-based tokenizer")
    
    def count_tokens(self, text: str) -> int:
        """
        Count tokens in text using character-based estimation
        
        Args:
            text: Input text
            
        Returns:
            Estimated number of tokens
        """
        return self._char_based_estimation(text)
    
    def _char_based_estimation(self, text: str) -> int:
        """
        Conservative character-based token estimation
        
        Args:
            text: Input text
            
        Returns:
            Estimated number of tokens
        """
        # Remove extra whitespace and count characters
        cleaned_text = " ".join(text.split())
        char_count = len(cleaned_text)
        
        # Conservative estimation: 1 token ≈ 4 characters
        estimated_tokens = (char_count + 3) // 4  # Ceiling division
        
        return estimated_tokens
    
    def truncate_to_tokens(self, text: str, max_tokens: int) -> str:
        """
        Truncate text to fit within token limit
        
        Args:
            text: Input text
            max_tokens: Maximum number of tokens
            
        Returns:
            Truncated text
        """
        return self._char_based_truncation(text, max_tokens)
    
    def _char_based_truncation(self, text: str, max_tokens: int) -> str:
        """
        Character-based text truncation
        
        Args:
            text: Input text
            max_tokens: Maximum number of tokens
            
        Returns:
            Truncated text
        """
        # Estimate characters needed for max_tokens
        max_chars = max_tokens * 4
        
        if len(text) <= max_chars:
            return text
        
        # Truncate and try to end at a word boundary
        truncated = text[:max_chars]
        last_space = truncated.rfind(' ')
        
        if last_space > max_chars * 0.8:  # If we can find a space in the last 20%
            return truncated[:last_space]
        
        return truncated


# Global tokenizer instance
tokenizer = Tokenizer()
