"""
Pydantic schemas for API requests and responses
"""

from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    """Response for file upload"""
    id: str = Field(..., description="Unique task identifier")
    status: str = Field(..., description="Processing status")
    message: str = Field(..., description="Status message")


class StatusResponse(BaseModel):
    """Response for processing status"""
    id: str = Field(..., description="Task identifier")
    status: str = Field(..., description="Processing status")
    progress: int = Field(0, description="Progress percentage")
    total_chunks: Optional[int] = Field(None, description="Total number of chunks")
    processed_chunks: Optional[int] = Field(None, description="Number of processed chunks")
    failed_chunks: Optional[int] = Field(0, description="Number of failed chunks")
    error_message: Optional[str] = Field(None, description="Error message if failed")


class Note(BaseModel):
    """Individual note structure"""
    id: str = Field(..., description="Note identifier")
    title: str = Field(..., description="Note title")
    content: str = Field(..., description="Note content")
    page: int = Field(..., description="Source page number")


class ChunkSummary(BaseModel):
    """Chunk summary structure"""
    chunk_id: str = Field(..., description="Chunk identifier")
    summary: str = Field(..., description="Generated summary")
    page_range: List[int] = Field(..., description="Page range covered")
    first_words: str = Field(..., description="First 8 words of chunk")
    verification: Dict[str, Any] = Field(..., description="Verification results")
    processed_at: str = Field(..., description="Processing timestamp")


class ResultResponse(BaseModel):
    """Response for processing results"""
    id: str = Field(..., description="Task identifier")
    status: str = Field(..., description="Processing status")
    filename: str = Field(..., description="Original filename")
    notes: List[Note] = Field(..., description="Generated notes")
    chunk_summaries: List[ChunkSummary] = Field(..., description="Chunk summaries")
    pages_processed: int = Field(..., description="Number of pages processed")
    chunks_processed: int = Field(..., description="Number of chunks processed")
    result_file: str = Field(..., description="Path to result markdown file")
    markdown_content: Optional[str] = Field(None, description="Raw markdown content")
    created_at: str = Field(..., description="Creation timestamp")
    updated_at: str = Field(..., description="Last update timestamp")


class RegenerateResponse(BaseModel):
    """Response for regeneration request"""
    message: str = Field(..., description="Status message")
    task_id: str = Field(..., description="Task identifier")


class ErrorResponse(BaseModel):
    """Error response structure"""
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    task_id: Optional[str] = Field(None, description="Task identifier if applicable")


class HealthResponse(BaseModel):
    """Health check response"""
    status: str = Field(..., description="Service status")
    timestamp: str = Field(..., description="Current timestamp")
    ollama_status: Optional[str] = Field(None, description="Ollama service status")
