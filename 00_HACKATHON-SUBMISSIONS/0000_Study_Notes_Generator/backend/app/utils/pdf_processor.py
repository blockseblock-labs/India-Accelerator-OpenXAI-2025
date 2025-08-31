"""
PDF processing utilities with text extraction and OCR support
"""

import os
import logging
from typing import List, Tuple, Optional
from pathlib import Path
import fitz  # PyMuPDF
import pdfplumber
from PIL import Image
import pytesseract
from ..config import config
import io

logger = logging.getLogger(__name__)


class PDFProcessor:
    """PDF processing with text extraction and OCR fallback"""
    
    def __init__(self):
        """Initialize PDF processor"""
        # Configure tesseract if path is provided
        if config.TESSERACT_CMD:
            pytesseract.pytesseract.tesseract_cmd = config.TESSERACT_CMD
            logger.info(f"Tesseract configured: {config.TESSERACT_CMD}")
        
        self.min_text_length = config.MIN_TEXT_LENGTH
    
    def extract_text_by_page(self, pdf_path: str, max_pages: Optional[int] = None) -> List[Tuple[int, str]]:
        """
        Extract text from PDF by page
        
        Args:
            pdf_path: Path to PDF file
            max_pages: Maximum pages to process (None for all)
            
        Returns:
            List of (page_number, text) tuples
        """
        pages = []
        
        try:
            # Try PyMuPDF first (faster)
            pages = self._extract_with_pymupdf(pdf_path, max_pages)
        except Exception as e:
            logger.warning(f"PyMuPDF extraction failed: {e}")
            try:
                # Fallback to pdfplumber
                pages = self._extract_with_pdfplumber(pdf_path, max_pages)
            except Exception as e2:
                logger.error(f"PDF text extraction failed: {e2}")
                raise
        
        # Process each page and apply OCR if needed
        processed_pages = []
        for page_num, text in pages:
            if not text or len(text.strip()) < self.min_text_length:
                logger.info(f"Page {page_num} has insufficient text, applying OCR")
                ocr_text = self._apply_ocr(pdf_path, page_num)
                if ocr_text:
                    text = ocr_text
                else:
                    text = f"[Page {page_num} - No text extracted]"
            
            processed_pages.append((page_num, text.strip()))
        
        return processed_pages
    
    def _extract_with_pymupdf(self, pdf_path: str, max_pages: Optional[int] = None) -> List[Tuple[int, str]]:
        """Extract text using PyMuPDF"""
        pages = []
        
        with fitz.open(pdf_path) as doc:
            total_pages = min(len(doc), max_pages or len(doc))
            
            for page_num in range(total_pages):
                page = doc.load_page(page_num)
                text = page.get_text()
                pages.append((page_num + 1, text))  # 1-indexed page numbers
        
        return pages
    
    def _extract_with_pdfplumber(self, pdf_path: str, max_pages: Optional[int] = None) -> List[Tuple[int, str]]:
        """Extract text using pdfplumber"""
        pages = []
        
        with pdfplumber.open(pdf_path) as pdf:
            total_pages = min(len(pdf.pages), max_pages or len(pdf.pages))
            
            for page_num in range(total_pages):
                page = pdf.pages[page_num]
                text = page.extract_text() or ""
                pages.append((page_num + 1, text))  # 1-indexed page numbers
        
        return pages
    
    def _apply_ocr(self, pdf_path: str, page_num: int) -> Optional[str]:
        """
        Apply OCR to a specific page
        
        Args:
            pdf_path: Path to PDF file
            page_num: Page number (1-indexed)
            
        Returns:
            Extracted text or None if failed
        """
        try:
            # Convert PDF page to image
            with fitz.open(pdf_path) as doc:
                page = doc.load_page(page_num - 1)  # Convert to 0-indexed
                
                # Get page dimensions
                mat = fitz.Matrix(2.0, 2.0)  # Scale up for better OCR
                pix = page.get_pixmap(matrix=mat)
                
                # Convert to PIL Image
                img_data = pix.tobytes("png")
                img = Image.open(io.BytesIO(img_data))
                
                # Apply OCR
                text = pytesseract.image_to_string(img)
                
                logger.info(f"OCR completed for page {page_num}: {len(text)} characters")
                return text
                
        except Exception as e:
            logger.error(f"OCR failed for page {page_num}: {e}")
            return None
    
    def get_page_count(self, pdf_path: str) -> int:
        """
        Get total number of pages in PDF
        
        Args:
            pdf_path: Path to PDF file
            
        Returns:
            Number of pages
        """
        try:
            with fitz.open(pdf_path) as doc:
                return len(doc)
        except Exception as e:
            logger.error(f"Failed to get page count: {e}")
            return 0


# Global PDF processor instance
pdf_processor = PDFProcessor()
