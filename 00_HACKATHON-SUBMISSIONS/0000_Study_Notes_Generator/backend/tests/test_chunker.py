"""
Unit tests for the chunker utility
"""

import pytest
from pathlib import Path
import tempfile
import json

from app.utils.chunker import Chunker
from app.utils.tokenizer import tokenizer


class TestChunker:
    """Test cases for Chunker class"""
    
    def setup_method(self):
        """Setup test environment"""
        self.chunker = Chunker(chunk_size=100, chunk_overlap=20)
    
    def test_chunk_pages_with_markers(self):
        """Test combining pages with markers"""
        pages = [
            (1, "This is page one content."),
            (2, "This is page two content."),
            (3, "This is page three content.")
        ]
        
        combined = self.chunker._combine_pages_with_markers(pages)
        
        assert "--- PAGE 1 ---" in combined
        assert "--- PAGE 2 ---" in combined
        assert "--- PAGE 3 ---" in combined
        assert "This is page one content." in combined
        assert "This is page two content." in combined
        assert "This is page three content." in combined
    
    def test_extract_page_range(self):
        """Test extracting page numbers from chunk text"""
        chunk_text = "Some content here.\n--- PAGE 1 ---\nMore content.\n--- PAGE 2 ---\nFinal content."
        
        page_range = self.chunker._extract_page_range(chunk_text)
        
        assert page_range == [1, 2]
    
    def test_extract_first_words(self):
        """Test extracting first N words from chunk text"""
        chunk_text = "This is a test chunk with multiple words for testing purposes."
        
        first_words = self.chunker._extract_first_words(chunk_text, 5)
        
        assert first_words == "This is a test chunk"
    
    def test_process_chunk(self):
        """Test processing a single chunk"""
        chunk_text = "This is a test chunk with some content for processing."
        
        chunk_data = self.chunker._process_chunk(chunk_text, 0)
        
        assert chunk_data["chunk_id"] == "chunk_0"
        assert chunk_data["text"] == chunk_text
        assert chunk_data["first_words"] == "This is a test chunk with some content"
        assert "approx_tokens" in chunk_data
        assert chunk_data["chunk_size"] == len(chunk_text)
    
    def test_chunk_pages_small_text(self):
        """Test chunking with small text that should fit in one chunk"""
        pages = [
            (1, "Short page content."),
            (2, "Another short page.")
        ]
        
        chunks = self.chunker.chunk_pages(pages)
        
        assert len(chunks) >= 1
        assert chunks[0]["page_range"] == [1, 2]
    
    def test_chunk_pages_large_text(self):
        """Test chunking with large text that should create multiple chunks"""
        # Create a large text that exceeds chunk size
        large_text = "This is a sentence. " * 50  # Repeat to create large text
        pages = [(1, large_text)]
        
        chunks = self.chunker.chunk_pages(pages)
        
        assert len(chunks) > 1
        assert all(chunk["page_range"] == [1] for chunk in chunks)
    
    def test_chunk_overlap(self):
        """Test that chunks have proper overlap"""
        # Create text that will definitely create multiple chunks
        large_text = "This is a test sentence. " * 100
        pages = [(1, large_text)]
        
        chunks = self.chunker.chunk_pages(pages)
        
        if len(chunks) > 1:
            # Check that consecutive chunks have some overlap
            for i in range(len(chunks) - 1):
                chunk1_text = chunks[i]["text"]
                chunk2_text = chunks[i + 1]["text"]
                
                # Find common text between chunks (overlap)
                overlap_found = False
                for j in range(len(chunk1_text) - 20, len(chunk1_text)):
                    if j > 0:
                        end_text = chunk1_text[j:]
                        if end_text in chunk2_text and len(end_text) > 10:
                            overlap_found = True
                            break
                
                assert overlap_found, f"No overlap found between chunks {i} and {i+1}"
    
    def test_save_chunks(self):
        """Test saving chunks to JSON files"""
        chunks = [
            {
                "chunk_id": "chunk_0",
                "text": "Test chunk 1",
                "page_range": [1],
                "approx_tokens": 10,
                "first_words": "Test chunk 1",
                "chunk_size": 12
            },
            {
                "chunk_id": "chunk_1",
                "text": "Test chunk 2",
                "page_range": [2],
                "approx_tokens": 10,
                "first_words": "Test chunk 2",
                "chunk_size": 12
            }
        ]
        
        with tempfile.TemporaryDirectory() as temp_dir:
            output_dir = Path(temp_dir)
            self.chunker.save_chunks(chunks, output_dir)
            
            # Check that files were created
            assert (output_dir / "chunk_0.json").exists()
            assert (output_dir / "chunk_1.json").exists()
            
            # Check file contents
            with open(output_dir / "chunk_0.json", 'r') as f:
                chunk_data = json.load(f)
                assert chunk_data["chunk_id"] == "chunk_0"
                assert chunk_data["text"] == "Test chunk 1"
    
    def test_token_counting(self):
        """Test that token counting works correctly"""
        test_text = "This is a test sentence for token counting."
        
        # Test with tiktoken if available
        token_count = tokenizer.count_tokens(test_text)
        
        assert token_count > 0
        assert isinstance(token_count, int)
    
    def test_chunk_size_configuration(self):
        """Test chunker with different size configurations"""
        small_chunker = Chunker(chunk_size=50, chunk_overlap=10)
        large_chunker = Chunker(chunk_size=200, chunk_overlap=40)
        
        test_text = "This is a test sentence. " * 20
        pages = [(1, test_text)]
        
        small_chunks = small_chunker.chunk_pages(pages)
        large_chunks = large_chunker.chunk_pages(pages)
        
        # Smaller chunk size should create more chunks
        assert len(small_chunks) >= len(large_chunks)


if __name__ == "__main__":
    pytest.main([__file__])
