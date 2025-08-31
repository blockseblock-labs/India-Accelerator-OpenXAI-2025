"""
Main FastAPI application for Study Notes Generator
"""

import asyncio
import json
import logging
import os
import shutil
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, Any

from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import config
from app.models.schemas import (
    UploadResponse, StatusResponse, ResultResponse, RegenerateResponse,
    HealthResponse, ErrorResponse
)
from app.services.processor import processing_service
from app.clients.ollama import OllamaClient

# Configure logging
logging.basicConfig(
    level=getattr(logging, config.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Study Notes Generator API",
    description="API for generating study notes from PDF documents using Ollama",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for task status (in production, use a database)
task_status: Dict[str, Dict[str, Any]] = {}
task_results: Dict[str, Dict[str, Any]] = {}


@app.on_event("startup")
async def startup_event():
    """Initialize application on startup"""
    logger.info("Starting Study Notes Generator API")
    
    # Ensure data directories exist
    Path(config.UPLOADS_DIR).mkdir(parents=True, exist_ok=True)
    
    # Check Ollama connection
    ollama_client = OllamaClient()
    ollama_healthy = await ollama_client.health_check()
    
    if ollama_healthy:
        logger.info("Ollama service is healthy")
    else:
        logger.warning("Ollama service is not available")


@app.get("/", response_model=Dict[str, str])
async def root():
    """Root endpoint"""
    return {
        "message": "Study Notes Generator API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    ollama_status = "unknown"
    try:
        ollama_client = OllamaClient()
        ollama_healthy = await ollama_client.health_check()
        ollama_status = "healthy" if ollama_healthy else "unhealthy"
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        ollama_status = "error"
    
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now().isoformat(),
        ollama_status=ollama_status
    )


@app.post("/api/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None
):
    """
    Upload a PDF file for processing
    
    Args:
        file: PDF file to upload
        background_tasks: FastAPI background tasks
        
    Returns:
        UploadResponse with task ID
    """
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )
    
    # Generate unique task ID
    task_id = str(uuid.uuid4())
    
    # Create task directory
    task_dir = Path(config.UPLOADS_DIR) / task_id
    task_dir.mkdir(parents=True, exist_ok=True)
    
    # Save uploaded file
    file_extension = Path(file.filename).suffix
    original_file_path = task_dir / f"original{file_extension}"
    
    try:
        with open(original_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        logger.error(f"Failed to save uploaded file: {e}")
        raise HTTPException(status_code=500, detail="Failed to save uploaded file")
    
    # Initialize task status
    task_status[task_id] = {
        "id": task_id,
        "status": "queued",
        "progress": 0,
        "filename": file.filename,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
        "total_chunks": 0,
        "processed_chunks": 0,
        "failed_chunks": 0
    }
    
    # Start background processing
    if background_tasks:
        background_tasks.add_task(process_document_background, task_id, str(original_file_path), file.filename)
    else:
        # For testing without background tasks
        asyncio.create_task(process_document_background(task_id, str(original_file_path), file.filename))
    
    logger.info(f"File uploaded successfully: {file.filename} -> {task_id}")
    
    return UploadResponse(
        id=task_id,
        status="queued",
        message="File uploaded successfully and processing started"
    )


async def process_document_background(task_id: str, file_path: str, filename: str):
    """Background task for processing document"""
    try:
        # Update status to processing
        task_status[task_id]["status"] = "processing"
        task_status[task_id]["updated_at"] = datetime.now().isoformat()
        
        # Process document
        result = await processing_service.process_document(task_id, file_path, filename)
        
        # Store result
        task_results[task_id] = result
        
        # Update final status
        task_status[task_id].update({
            "status": "completed",
            "progress": 100,
            "updated_at": datetime.now().isoformat(),
            "pages_processed": result.get("pages_processed", 0),
            "chunks_processed": result.get("chunks_processed", 0)
        })
        
        logger.info(f"Document processing completed: {task_id}")
        
    except Exception as e:
        logger.error(f"Document processing failed for {task_id}: {e}")
        
        # Update status to failed
        task_status[task_id].update({
            "status": "failed",
            "error_message": str(e),
            "updated_at": datetime.now().isoformat()
        })


@app.get("/api/status/{task_id}", response_model=StatusResponse)
async def get_status(task_id: str):
    """
    Get the processing status of a task
    
    Args:
        task_id: Unique task identifier
        
    Returns:
        StatusResponse with current status and progress
    """
    if task_id not in task_status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = task_status[task_id]
    
    return StatusResponse(
        id=task_id,
        status=task["status"],
        progress=task.get("progress", 0),
        total_chunks=task.get("total_chunks"),
        processed_chunks=task.get("processed_chunks"),
        failed_chunks=task.get("failed_chunks", 0),
        error_message=task.get("error_message")
    )


@app.get("/api/result/{task_id}", response_model=ResultResponse)
async def get_result(task_id: str):
    """
    Get the generated notes for a completed task
    
    Args:
        task_id: Unique task identifier
        
    Returns:
        ResultResponse with generated notes
    """
    if task_id not in task_status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = task_status[task_id]
    
    if task["status"] == "processing":
        raise HTTPException(status_code=202, detail="Task still processing")
    
    if task["status"] == "failed":
        raise HTTPException(status_code=500, detail=f"Task failed: {task.get('error_message', 'Unknown error')}")
    
    if task_id not in task_results:
        raise HTTPException(status_code=404, detail="Result not found")
    
    result = task_results[task_id]
    
    # Load result.json to get structured data
    result_file = Path(config.UPLOADS_DIR) / task_id / "result.json"
    if not result_file.exists():
        raise HTTPException(status_code=404, detail="Result file not found")
    
    try:
        with open(result_file, 'r', encoding='utf-8') as f:
            result_data = json.load(f)
    except Exception as e:
        logger.error(f"Failed to load result file: {e}")
        raise HTTPException(status_code=500, detail="Failed to load result data")
    
    # Load raw markdown content
    markdown_file = Path(config.UPLOADS_DIR) / task_id / "result.md"
    markdown_content = None
    if markdown_file.exists():
        try:
            with open(markdown_file, 'r', encoding='utf-8') as f:
                markdown_content = f.read()
        except Exception as e:
            logger.error(f"Failed to load markdown file: {e}")
    
    # Convert to API response format
    notes = []
    if "notes" in result_data:
        # Parse markdown notes into structured format
        notes_text = result_data["notes"]
        # Simple parsing - in production, use a proper markdown parser
        sections = notes_text.split('\n## ')
        for i, section in enumerate(sections):
            if section.strip():
                lines = section.strip().split('\n')
                title = lines[0].replace('#', '').strip()
                content = '\n'.join(lines[1:]).strip()
                notes.append({
                    "id": f"note_{i}",
                    "title": title,
                    "content": content,
                    "page": 1  # Default page number
                })
    
    return ResultResponse(
        id=task_id,
        status=task["status"],
        filename=task["filename"],
        notes=notes,
        chunk_summaries=result_data.get("chunk_summaries", []),
        pages_processed=result.get("pages_processed", 0),
        chunks_processed=result.get("chunks_processed", 0),
        result_file=str(markdown_file),
        markdown_content=markdown_content,
        created_at=task["created_at"],
        updated_at=task["updated_at"]
    )


@app.post("/api/regenerate/{task_id}", response_model=RegenerateResponse)
async def regenerate_notes(task_id: str, background_tasks: BackgroundTasks = None):
    """
    Regenerate notes for a completed task
    
    Args:
        task_id: Unique task identifier
        background_tasks: FastAPI background tasks
        
    Returns:
        RegenerateResponse with confirmation message
    """
    if task_id not in task_status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Reset task to processing state
    task_status[task_id].update({
        "status": "processing",
        "progress": 0,
        "updated_at": datetime.now().isoformat()
    })
    
    # Get original file path
    task_dir = Path(config.UPLOADS_DIR) / task_id
    original_files = list(task_dir.glob("original.*"))
    
    if not original_files:
        raise HTTPException(status_code=404, detail="Original file not found")
    
    original_file = original_files[0]
    filename = task_status[task_id]["filename"]
    
    # Start background regeneration
    if background_tasks:
        background_tasks.add_task(process_document_background, task_id, str(original_file), filename)
    else:
        asyncio.create_task(process_document_background(task_id, str(original_file), filename))
    
    return RegenerateResponse(
        message="Notes regeneration started",
        task_id=task_id
    )


@app.get("/api/download/{task_id}")
async def download_result(task_id: str):
    """
    Download the result markdown file
    
    Args:
        task_id: Unique task identifier
        
    Returns:
        FileResponse with markdown file
    """
    if task_id not in task_status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    result_file = Path(config.UPLOADS_DIR) / task_id / "result.md"
    
    if not result_file.exists():
        raise HTTPException(status_code=404, detail="Result file not found")
    
    filename = task_status[task_id]["filename"]
    download_filename = f"study_notes_{Path(filename).stem}.md"
    
    return FileResponse(
        path=str(result_file),
        filename=download_filename,
        media_type="text/markdown"
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Custom HTTP exception handler"""
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=exc.detail,
            detail=str(exc)
        ).dict()
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """General exception handler"""
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal server error",
            detail=str(exc)
        ).dict()
    )


if __name__ == "__main__":
    import uvicorn
    
    port = config.API_PORT
    uvicorn.run(app, host="0.0.0.0", port=port)
