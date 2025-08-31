"""
Unit tests for Ollama client
"""

import pytest
import asyncio
from unittest.mock import patch, AsyncMock

from app.clients.ollama import OllamaClient


class TestOllamaClient:
    """Test cases for OllamaClient class"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = OllamaClient(base_url="http://localhost:11434", model="test-model")
    
    def test_client_initialization(self):
        """Test client initialization"""
        assert self.client.base_url == "http://localhost:11434"
        assert self.client.model == "test-model"
        assert self.client.predict_path == "/api/generate"
    
    @patch('app.clients.ollama.config')
    def test_mock_mode_initialization(self, mock_config):
        """Test client initialization in mock mode"""
        mock_config.OLLAMA_MOCK = True
        mock_config.OLLAMA_PREDICT_PATH = "/api/generate"
        
        client = OllamaClient()
        assert client.mock is True
    
    @pytest.mark.asyncio
    async def test_mock_predict_summary(self):
        """Test mock prediction for summary prompts"""
        self.client.mock = True
        
        prompt = "You are an expert at creating structured study notes. Please summarize this text."
        result = await self.client.predict(prompt, max_tokens=1024)
        
        assert "Summary" in result
        assert "Key Points" in result
        assert "Details" in result
        assert "Conclusion" in result
    
    @pytest.mark.asyncio
    async def test_mock_predict_verification(self):
        """Test mock prediction for verification prompts"""
        self.client.mock = True
        
        prompt = "You are a fact-checker verifying the accuracy of a summary."
        result = await self.client.predict(prompt, max_tokens=512)
        
        assert "Verification Results" in result
        assert "Supported Claims" in result
        assert "Unsupported Claims" in result
    
    @pytest.mark.asyncio
    async def test_mock_predict_aggregation(self):
        """Test mock prediction for aggregation prompts"""
        self.client.mock = True
        
        prompt = "You are an expert at creating comprehensive study notes from multiple document sections."
        result = await self.client.predict(prompt, max_tokens=2048)
        
        assert "Study Notes" in result
        assert "Introduction" in result
        assert "Main Concepts" in result
        assert "Summary" in result
    
    @pytest.mark.asyncio
    async def test_mock_predict_generic(self):
        """Test mock prediction for generic prompts"""
        self.client.mock = True
        
        prompt = "This is a generic test prompt."
        result = await self.client.predict(prompt, max_tokens=100)
        
        assert "mock response" in result.lower()
        assert "Hash:" in result
    
    @pytest.mark.asyncio
    async def test_real_predict_success(self):
        """Test real prediction with successful response"""
        self.client.mock = False
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.json.return_value = {"response": "Test response from Ollama"}
            mock_response.raise_for_status.return_value = None
            
            mock_client_instance = AsyncMock()
            mock_client_instance.__aenter__.return_value = mock_client_instance
            mock_client_instance.__aexit__.return_value = None
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value = mock_client_instance
            
            result = await self.client.predict("Test prompt", max_tokens=100)
            
            assert result == "Test response from Ollama"
            mock_client_instance.post.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_real_predict_timeout(self):
        """Test real prediction with timeout error"""
        self.client.mock = False
        
        with patch('httpx.AsyncClient') as mock_client:
            from httpx import TimeoutException
            
            mock_client_instance = AsyncMock()
            mock_client_instance.__aenter__.return_value = mock_client_instance
            mock_client_instance.__aexit__.return_value = None
            mock_client_instance.post.side_effect = TimeoutException("Request timed out")
            mock_client.return_value = mock_client_instance
            
            with pytest.raises(TimeoutException):
                await self.client.predict("Test prompt", max_tokens=100)
    
    @pytest.mark.asyncio
    async def test_real_predict_http_error(self):
        """Test real prediction with HTTP error"""
        self.client.mock = False
        
        with patch('httpx.AsyncClient') as mock_client:
            from httpx import HTTPStatusError
            
            mock_response = AsyncMock()
            mock_response.status_code = 500
            mock_response.text = "Internal server error"
            
            mock_client_instance = AsyncMock()
            mock_client_instance.__aenter__.return_value = mock_client_instance
            mock_client_instance.__aexit__.return_value = None
            mock_client_instance.post.side_effect = HTTPStatusError("Server error", request=None, response=mock_response)
            mock_client.return_value = mock_client_instance
            
            with pytest.raises(HTTPStatusError):
                await self.client.predict("Test prompt", max_tokens=100)
    
    @pytest.mark.asyncio
    async def test_health_check_mock_mode(self):
        """Test health check in mock mode"""
        self.client.mock = True
        
        result = await self.client.health_check()
        assert result is True
    
    @pytest.mark.asyncio
    async def test_health_check_success(self):
        """Test health check with successful response"""
        self.client.mock = False
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.status_code = 200
            
            mock_client_instance = AsyncMock()
            mock_client_instance.__aenter__.return_value = mock_client_instance
            mock_client_instance.__aexit__.return_value = None
            mock_client_instance.get.return_value = mock_response
            mock_client.return_value = mock_client_instance
            
            result = await self.client.health_check()
            assert result is True
    
    @pytest.mark.asyncio
    async def test_health_check_failure(self):
        """Test health check with failed response"""
        self.client.mock = False
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_client_instance = AsyncMock()
            mock_client_instance.__aenter__.return_value = mock_client_instance
            mock_client_instance.__aexit__.return_value = None
            mock_client_instance.get.side_effect = Exception("Connection failed")
            mock_client.return_value = mock_client_instance
            
            result = await self.client.health_check()
            assert result is False
    
    def test_mock_predict_deterministic(self):
        """Test that mock predictions are deterministic for same prompt"""
        self.client.mock = True
        
        prompt = "Test prompt for deterministic response"
        
        # Run multiple times and check consistency
        results = []
        for _ in range(3):
            result = asyncio.run(self.client.predict(prompt, max_tokens=100))
            results.append(result)
        
        # All results should be the same
        assert len(set(results)) == 1
    
    def test_mock_predict_different_prompts(self):
        """Test that different prompts produce different mock responses"""
        self.client.mock = True
        
        prompt1 = "First test prompt"
        prompt2 = "Second test prompt"
        
        result1 = asyncio.run(self.client.predict(prompt1, max_tokens=100))
        result2 = asyncio.run(self.client.predict(prompt2, max_tokens=100))
        
        # Results should be different
        assert result1 != result2


if __name__ == "__main__":
    pytest.main([__file__])
