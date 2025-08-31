"""
Main processing service for Study Notes Generator
"""

import asyncio
import json
import logging
import os
import shutil
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional
import uuid

from ..config import config
from ..clients.ollama import OllamaClient
from ..utils.pdf_processor import pdf_processor
from ..utils.chunker import chunker
from ..utils.prompts import PromptTemplates

logger = logging.getLogger(__name__)


class ProcessingService:
    """Main service for processing PDF documents into study notes"""
    
    def __init__(self):
        """Initialize processing service"""
        self.ollama_client = OllamaClient()
        self.prompts = PromptTemplates()
        
        # Ensure data directories exist
        Path(config.UPLOADS_DIR).mkdir(parents=True, exist_ok=True)
    
    async def process_document(self, task_id: str, file_path: str, filename: str) -> Dict[str, Any]:
        """
        Process a document through the complete pipeline
        
        Args:
            task_id: Unique task identifier
            file_path: Path to uploaded file
            filename: Original filename
            
        Returns:
            Processing result
        """
        task_dir = Path(config.UPLOADS_DIR) / task_id
        task_dir.mkdir(parents=True, exist_ok=True)
        
        # Setup logging for this task
        log_file = task_dir / "process.log"
        task_logger = self._setup_task_logger(log_file)
        
        try:
            task_logger.info(f"Starting processing for task {task_id}")
            task_logger.info(f"File: {filename}")
            
            # Step 1: Extract text from PDF
            task_logger.info("Step 1: Extracting text from PDF")
            pages = await self._extract_text(file_path, task_logger)
            
            # Step 2: Create chunks
            task_logger.info("Step 2: Creating text chunks")
            chunks = await self._create_chunks(pages, task_dir, task_logger)
            
            # Step 3: Process chunks with Ollama
            task_logger.info("Step 3: Processing chunks with Ollama")
            chunk_summaries = await self._process_chunks(chunks, task_logger)
            
            # Step 4: Aggregate results
            task_logger.info("Step 4: Aggregating results")
            final_result = await self._aggregate_results(chunk_summaries, filename, task_logger)
            
            # Step 5: Save results
            task_logger.info("Step 5: Saving results")
            await self._save_results(task_dir, final_result, task_logger)
            
            task_logger.info("Processing completed successfully")
            
            return {
                "status": "completed",
                "task_id": task_id,
                "filename": filename,
                "pages_processed": len(pages),
                "chunks_processed": len(chunks),
                "result_file": str(task_dir / "result.md"),
                "created_at": datetime.now().isoformat()
            }
            
        except Exception as e:
            task_logger.error(f"Processing failed: {str(e)}")
            raise
    
    async def _extract_text(self, file_path: str, task_logger: logging.Logger) -> List[tuple]:
        """Extract text from PDF file"""
        try:
            pages = pdf_processor.extract_text_by_page(file_path, config.MAX_PAGES)
            task_logger.info(f"Extracted text from {len(pages)} pages")
            return pages
        except Exception as e:
            task_logger.error(f"Text extraction failed: {e}")
            raise
    
    async def _create_chunks(self, pages: List[tuple], task_dir: Path, task_logger: logging.Logger) -> List[Dict[str, Any]]:
        """Create chunks from extracted text"""
        try:
            # Save individual page texts
            pages_dir = task_dir / "pages"
            pages_dir.mkdir(exist_ok=True)
            
            for page_num, text in pages:
                page_file = pages_dir / f"{page_num}.txt"
                with open(page_file, 'w', encoding='utf-8') as f:
                    f.write(text)
            
            # Create chunks
            chunks = chunker.chunk_pages(pages)
            
            # Save chunks
            chunks_dir = task_dir / "chunks"
            chunker.save_chunks(chunks, chunks_dir)
            
            task_logger.info(f"Created {len(chunks)} chunks")
            return chunks
            
        except Exception as e:
            task_logger.error(f"Chunking failed: {e}")
            raise
    
    async def _process_chunks(self, chunks: List[Dict[str, Any]], task_logger: logging.Logger) -> List[Dict[str, Any]]:
        """Process chunks with Ollama for summarization and verification"""
        chunk_summaries = []
        
        for i, chunk in enumerate(chunks):
            task_logger.info(f"Processing chunk {i+1}/{len(chunks)}: {chunk['chunk_id']}")
            
            try:
                # Step 1: Generate summary
                summary = await self._generate_chunk_summary(chunk, task_logger)
                
                # Step 2: Verify summary
                verification = await self._verify_chunk_summary(summary, chunk['text'], task_logger)
                
                chunk_summary = {
                    "chunk_id": chunk['chunk_id'],
                    "summary": summary,
                    "verification": verification,
                    "page_range": chunk['page_range'],
                    "first_words": chunk['first_words'],
                    "processed_at": datetime.now().isoformat()
                }
                
                chunk_summaries.append(chunk_summary)
                task_logger.info(f"Chunk {chunk['chunk_id']} processed successfully")
                
            except Exception as e:
                task_logger.error(f"Failed to process chunk {chunk['chunk_id']}: {e}")
                # Continue with other chunks
                continue
        
        return chunk_summaries
    
    async def _generate_chunk_summary(self, chunk: Dict[str, Any], task_logger: logging.Logger) -> str:
        """Generate summary for a chunk"""
        prompt = self.prompts.chunk_summary_prompt(chunk['text'], chunk['chunk_id'])
        
        for attempt in range(config.MAX_RETRIES + 1):
            try:
                summary = await self.ollama_client.predict(prompt, max_tokens=1024)
                task_logger.debug(f"Generated summary for {chunk['chunk_id']}: {len(summary)} characters")
                return summary
            except Exception as e:
                task_logger.warning(f"Summary generation attempt {attempt + 1} failed: {e}")
                if attempt == config.MAX_RETRIES:
                    raise
                await asyncio.sleep(1)  # Brief delay before retry
    
    async def _verify_chunk_summary(self, summary: str, original_text: str, task_logger: logging.Logger) -> Dict[str, Any]:
        """Verify summary against original text"""
        prompt = self.prompts.verifier_prompt(summary, original_text)
        
        for attempt in range(config.MAX_RETRIES + 1):
            try:
                verification_result = await self.ollama_client.predict(prompt, max_tokens=512)
                
                # Parse verification result
                verification = self._parse_verification_result(verification_result)
                
                task_logger.debug(f"Verification completed: {len(verification.get('supported_claims', []))} supported claims")
                return verification
                
            except Exception as e:
                task_logger.warning(f"Verification attempt {attempt + 1} failed: {e}")
                if attempt == config.MAX_RETRIES:
                    # Return empty verification on final failure
                    return {"supported_claims": [], "unsupported_claims": [], "verification_text": "Verification failed"}
                await asyncio.sleep(1)
    
    def _parse_verification_result(self, verification_text: str) -> Dict[str, Any]:
        """Parse verification result text into structured format"""
        supported_claims = []
        unsupported_claims = []
        
        lines = verification_text.split('\n')
        for line in lines:
            line = line.strip()
            if line.startswith('✅'):
                claim = line[1:].strip()
                if ':' in claim:
                    claim = claim.split(':', 1)[0].strip()
                supported_claims.append(claim)
            elif line.startswith('❌'):
                claim = line[1:].strip()
                if ':' in claim:
                    claim = claim.split(':', 1)[0].strip()
                unsupported_claims.append(claim)
        
        return {
            "supported_claims": supported_claims,
            "unsupported_claims": unsupported_claims,
            "verification_text": verification_text
        }
    
    async def _aggregate_results(self, chunk_summaries: List[Dict[str, Any]], filename: str, task_logger: logging.Logger) -> Dict[str, Any]:
        """Aggregate chunk summaries into final result"""
        if not chunk_summaries:
            raise ValueError("No chunk summaries to aggregate")
        
        # Create aggregation prompt
        prompt = self.prompts.aggregation_prompt(chunk_summaries, filename)
        
        for attempt in range(config.MAX_RETRIES + 1):
            try:
                aggregated_notes = await self.ollama_client.predict(prompt, max_tokens=2048)
                
                # Final verification
                final_verification_prompt = self.prompts.final_verification_prompt(aggregated_notes, chunk_summaries)
                final_verification = await self.ollama_client.predict(final_verification_prompt, max_tokens=1024)
                
                result = {
                    "notes": aggregated_notes,
                    "final_verification": final_verification,
                    "chunk_summaries": chunk_summaries,
                    "aggregated_at": datetime.now().isoformat()
                }
                
                task_logger.info(f"Aggregation completed: {len(aggregated_notes)} characters")
                return result
                
            except Exception as e:
                task_logger.warning(f"Aggregation attempt {attempt + 1} failed: {e}")
                if attempt == config.MAX_RETRIES:
                    raise
                await asyncio.sleep(1)
    
    async def _save_results(self, task_dir: Path, result: Dict[str, Any], task_logger: logging.Logger) -> None:
        """Save processing results to files"""
        try:
            # Save markdown result
            result_md_file = task_dir / "result.md"
            with open(result_md_file, 'w', encoding='utf-8') as f:
                f.write(result['notes'])
            
            # Save structured result
            result_json_file = task_dir / "result.json"
            with open(result_json_file, 'w', encoding='utf-8') as f:
                json.dump(result, f, indent=2, ensure_ascii=False)
            
            # Save chunk summaries
            summaries_file = task_dir / "chunk_summaries.json"
            with open(summaries_file, 'w', encoding='utf-8') as f:
                json.dump(result['chunk_summaries'], f, indent=2, ensure_ascii=False)
            
            task_logger.info(f"Results saved to {task_dir}")
            
        except Exception as e:
            task_logger.error(f"Failed to save results: {e}")
            raise
    
    def _setup_task_logger(self, log_file: Path) -> logging.Logger:
        """Setup logger for specific task"""
        task_logger = logging.getLogger(f"task_{log_file.parent.name}")
        task_logger.setLevel(logging.INFO)
        
        # File handler
        file_handler = logging.FileHandler(log_file)
        file_handler.setLevel(logging.INFO)
        
        # Formatter
        formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
        file_handler.setFormatter(formatter)
        
        # Add handler if not already added
        if not task_logger.handlers:
            task_logger.addHandler(file_handler)
        
        return task_logger


# Global processing service instance
processing_service = ProcessingService()
