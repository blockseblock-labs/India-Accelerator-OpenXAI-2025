"""
Configuration settings for the Study Notes Generator backend
"""

import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Application configuration"""
    
    # API Configuration
    API_PORT: int = int(os.getenv("API_PORT", "8000"))
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # File Processing Configuration
    MAX_PAGES: int = int(os.getenv("MAX_PAGES", "400"))
    CHUNK_SIZE: int = int(os.getenv("CHUNK_SIZE", "1000"))
    CHUNK_OVERLAP: int = int(os.getenv("CHUNK_OVERLAP", "150"))
    
    # Ollama Configuration
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_PREDICT_PATH: str = os.getenv("OLLAMA_PREDICT_PATH", "/api/generate")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "llama2")
    OLLAMA_MOCK: bool = os.getenv("OLLAMA_MOCK", "false").lower() == "true"
    
    # File Storage Configuration
    DATA_DIR: str = os.getenv("DATA_DIR", "data")
    UPLOADS_DIR: str = os.path.join(DATA_DIR, "uploads")
    
    # OCR Configuration
    TESSERACT_CMD: Optional[str] = os.getenv("TESSERACT_CMD")
    MIN_TEXT_LENGTH: int = int(os.getenv("MIN_TEXT_LENGTH", "15"))
    
    # Processing Configuration
    MAX_RETRIES: int = int(os.getenv("MAX_RETRIES", "2"))
    CHUNK_PROCESSING_TIMEOUT: int = int(os.getenv("CHUNK_PROCESSING_TIMEOUT", "300"))  # 5 minutes


# Global config instance
config = Config()
