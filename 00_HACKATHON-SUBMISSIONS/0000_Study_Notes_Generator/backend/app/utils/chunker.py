"""
Text chunking utilities with deterministic chunking and overlap
"""

import json
import logging
from typing import List, Dict, Any, Tuple
from pathlib import Path
from ..utils.tokenizer import tokenizer
from ..config import config

logger = logging.getLogger(__name__)


class Chunker:
    """Text chunking with token-based sizing and overlap"""
    
    def __init__(self, chunk_size: int = None, chunk_overlap: int = None):
        """
        Initialize chunker
        
        Args:
            chunk_size: Target chunk size in tokens
            chunk_overlap: Overlap size in tokens
        """
        self.chunk_size = chunk_size or config.CHUNK_SIZE
        self.chunk_overlap = chunk_overlap or config.CHUNK_OVERLAP
        
        logger.info(f"Initialized chunker: size={self.chunk_size}, overlap={self.chunk_overlap}")
    
    def chunk_pages(self, pages: List[Tuple[int, str]]) -> List[Dict[str, Any]]:
        """
        Chunk pages into token-sized chunks with overlap
        
        Args:
            pages: List of (page_number, text) tuples
            
        Returns:
            List of chunk dictionaries
        """
        chunks = []
        chunk_id = 0
        
        # Combine all pages into a single text with page markers
        combined_text = self._combine_pages_with_markers(pages)
        
        # Create chunks
        text_chunks = self._create_chunks(combined_text)
        
        # Process each chunk
        for chunk_text in text_chunks:
            chunk_data = self._process_chunk(chunk_text, chunk_id)
            if chunk_data:
                chunks.append(chunk_data)
                chunk_id += 1
        
        logger.info(f"Created {len(chunks)} chunks from {len(pages)} pages")
        return chunks
    
    def _combine_pages_with_markers(self, pages: List[Tuple[int, str]]) -> str:
        """
        Combine pages with page number markers
        
        Args:
            pages: List of (page_number, text) tuples
            
        Returns:
            Combined text with page markers
        """
        combined = []
        
        for page_num, text in pages:
            # Add page marker
            combined.append(f"\n--- PAGE {page_num} ---\n")
            combined.append(text)
            combined.append("\n")
        
        return "".join(combined)
    
    def _create_chunks(self, text: str) -> List[str]:
        """
        Create overlapping chunks from text
        
        Args:
            text: Input text
            
        Returns:
            List of text chunks
        """
        chunks = []
        start = 0
        
        while start < len(text):
            # Find the end position for this chunk
            end = self._find_chunk_end(text, start)
            
            # Extract chunk
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            # Move start position for next chunk (with overlap)
            if end >= len(text):
                break
            
            # Find overlap start position
            overlap_start = self._find_overlap_start(text, start, end)
            start = overlap_start
        
        return chunks
    
    def _find_chunk_end(self, text: str, start: int) -> int:
        """
        Find the end position for a chunk
        
        Args:
            text: Input text
            start: Start position
            
        Returns:
            End position
        """
        # Start with a reasonable chunk size estimate
        estimated_chars = self.chunk_size * 4  # Conservative estimate
        end = min(start + estimated_chars, len(text))
        
        # If we haven't reached the end, try to find a good break point
        if end < len(text):
            # Look for sentence endings or paragraph breaks
            for i in range(end, max(start + estimated_chars // 2, end - 200), -1):
                if text[i] in '.!?':
                    end = i + 1
                    break
                elif text[i] == '\n' and i > start + estimated_chars // 2:
                    end = i
                    break
        
        return end
    
    def _find_overlap_start(self, text: str, chunk_start: int, chunk_end: int) -> int:
        """
        Find the start position for the next chunk (with overlap)
        
        Args:
            text: Input text
            chunk_start: Start of current chunk
            chunk_end: End of current chunk
            
        Returns:
            Start position for next chunk
        """
        # Calculate overlap in characters (conservative estimate)
        overlap_chars = self.chunk_overlap * 4
        
        # Start from the end of current chunk minus overlap
        overlap_start = max(chunk_start + 1, chunk_end - overlap_chars)
        
        # Try to find a good break point for the overlap
        for i in range(overlap_start, min(chunk_end, overlap_start + 200)):
            if text[i] in '.!?\n':
                return i + 1
        
        return overlap_start
    
    def _process_chunk(self, chunk_text: str, chunk_id: int) -> Dict[str, Any]:
        """
        Process a single chunk and extract metadata
        
        Args:
            chunk_text: Chunk text
            chunk_id: Chunk identifier
            
        Returns:
            Chunk data dictionary
        """
        # Count tokens
        token_count = tokenizer.count_tokens(chunk_text)
        
        # Extract page range
        page_range = self._extract_page_range(chunk_text)
        
        # Get first 8 words
        first_words = self._extract_first_words(chunk_text)
        
        return {
            "chunk_id": f"chunk_{chunk_id}",
            "text": chunk_text,
            "page_range": page_range,
            "approx_tokens": token_count,
            "first_words": first_words,
            "chunk_size": len(chunk_text)
        }
    
    def _extract_page_range(self, chunk_text: str) -> List[int]:
        """
        Extract page numbers from chunk text
        
        Args:
            chunk_text: Chunk text
            
        Returns:
            List of page numbers
        """
        import re
        
        # Find all page markers in the chunk
        page_markers = re.findall(r'--- PAGE (\d+) ---', chunk_text)
        
        if page_markers:
            # Convert to integers and return unique sorted list
            pages = sorted(set(int(p) for p in page_markers))
            return pages
        
        return []
    
    def _extract_first_words(self, chunk_text: str, num_words: int = 8) -> str:
        """
        Extract first N words from chunk text
        
        Args:
            chunk_text: Chunk text
            num_words: Number of words to extract
            
        Returns:
            First N words as string
        """
        # Clean text and split into words
        words = chunk_text.replace('\n', ' ').split()
        
        # Take first N words
        first_words = words[:num_words]
        
        return ' '.join(first_words)
    
    def save_chunks(self, chunks: List[Dict[str, Any]], output_dir: Path) -> None:
        """
        Save chunks to JSON files
        
        Args:
            chunks: List of chunk dictionaries
            output_dir: Output directory
        """
        output_dir.mkdir(parents=True, exist_ok=True)
        
        for chunk in chunks:
            chunk_file = output_dir / f"{chunk['chunk_id']}.json"
            
            with open(chunk_file, 'w', encoding='utf-8') as f:
                json.dump(chunk, f, indent=2, ensure_ascii=False)
        
        logger.info(f"Saved {len(chunks)} chunks to {output_dir}")


# Global chunker instance
chunker = Chunker()
