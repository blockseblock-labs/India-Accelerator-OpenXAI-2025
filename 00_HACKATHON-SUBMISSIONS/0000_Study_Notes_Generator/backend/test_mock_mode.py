#!/usr/bin/env python3
"""
Test script to demonstrate the backend running in mock mode
"""

import asyncio
import os
import sys
import tempfile
from pathlib import Path

# Add the app directory to the path
sys.path.insert(0, str(Path(__file__).parent))

from app.config import config
from app.services.processor import processing_service
from app.clients.ollama import OllamaClient


async def test_mock_mode():
    """Test the backend in mock mode"""
    print("🧪 Testing Study Notes Generator in Mock Mode")
    print("=" * 50)
    
    # Set mock mode
    config.OLLAMA_MOCK = True
    
    # Test Ollama client
    print("\n1. Testing Ollama Client...")
    ollama_client = OllamaClient()
    
    # Test health check
    health_status = await ollama_client.health_check()
    print(f"   ✅ Ollama health check: {health_status}")
    
    # Test prediction
    test_prompt = "Summarize this text: The quick brown fox jumps over the lazy dog."
    response = await ollama_client.predict(test_prompt, max_tokens=100)
    print(f"   ✅ Mock prediction successful: {len(response)} characters")
    print(f"   📝 Sample response: {response[:100]}...")
    
    # Create a sample PDF for testing
    print("\n2. Creating sample PDF...")
    sample_pdf = create_sample_pdf()
    print(f"   ✅ Sample PDF created: {sample_pdf}")
    
    # Test document processing
    print("\n3. Testing document processing...")
    task_id = "test-mock-123"
    
    try:
        result = await processing_service.process_document(
            task_id=task_id,
            file_path=str(sample_pdf),
            filename="sample.pdf"
        )
        
        print(f"   ✅ Processing completed successfully!")
        print(f"   📊 Pages processed: {result.get('pages_processed', 0)}")
        print(f"   📊 Chunks processed: {result.get('chunks_processed', 0)}")
        print(f"   📁 Result file: {result.get('result_file', 'N/A')}")
        
        # Check if result files were created
        task_dir = Path(config.UPLOADS_DIR) / task_id
        result_md = task_dir / "result.md"
        result_json = task_dir / "result.json"
        
        if result_md.exists():
            print(f"   📄 Markdown result created: {result_md}")
            with open(result_md, 'r') as f:
                content = f.read()
                print(f"   📝 Result preview: {content[:200]}...")
        
        if result_json.exists():
            print(f"   📄 JSON result created: {result_json}")
        
        print("\n🎉 Mock mode test completed successfully!")
        
    except Exception as e:
        print(f"   ❌ Processing failed: {e}")
        raise
    
    finally:
        # Cleanup
        if sample_pdf.exists():
            sample_pdf.unlink()


def create_sample_pdf():
    """Create a sample PDF for testing"""
    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import letter
        
        # Create temporary PDF file
        pdf_path = Path(tempfile.gettempdir()) / "sample_test.pdf"
        
        # Create PDF with sample content
        c = canvas.Canvas(str(pdf_path), pagesize=letter)
        
        # Page 1
        c.drawString(100, 750, "Sample Document for Testing")
        c.drawString(100, 720, "Page 1")
        c.drawString(100, 700, "This is a sample document created for testing the Study Notes Generator.")
        c.drawString(100, 680, "It contains multiple pages with different content to test the processing pipeline.")
        c.drawString(100, 660, "The document includes various topics and concepts that should be extracted.")
        c.drawString(100, 640, "Key concepts include: machine learning, artificial intelligence, and data science.")
        c.drawString(100, 620, "These concepts are fundamental to modern computing and technology.")
        
        # Page 2
        c.showPage()
        c.drawString(100, 750, "Page 2")
        c.drawString(100, 730, "Machine Learning Fundamentals")
        c.drawString(100, 710, "Machine learning is a subset of artificial intelligence that enables computers to learn.")
        c.drawString(100, 690, "It involves algorithms that can identify patterns in data and make predictions.")
        c.drawString(100, 670, "Common types include supervised learning, unsupervised learning, and reinforcement learning.")
        c.drawString(100, 650, "Applications include image recognition, natural language processing, and recommendation systems.")
        
        # Page 3
        c.showPage()
        c.drawString(100, 750, "Page 3")
        c.drawString(100, 730, "Data Science Applications")
        c.drawString(100, 710, "Data science combines statistics, programming, and domain expertise to extract insights.")
        c.drawString(100, 690, "It involves collecting, cleaning, analyzing, and visualizing data.")
        c.drawString(100, 670, "Tools include Python, R, SQL, and various visualization libraries.")
        c.drawString(100, 650, "The field is growing rapidly with applications in business, healthcare, and research.")
        
        c.save()
        return pdf_path
        
    except ImportError:
        # Fallback: create a text file if reportlab is not available
        print("   ⚠️  reportlab not available, creating text file instead")
        text_path = Path(tempfile.gettempdir()) / "sample_test.txt"
        
        content = """Sample Document for Testing
Page 1
This is a sample document created for testing the Study Notes Generator.
It contains multiple pages with different content to test the processing pipeline.
The document includes various topics and concepts that should be extracted.
Key concepts include: machine learning, artificial intelligence, and data science.
These concepts are fundamental to modern computing and technology.

Page 2
Machine Learning Fundamentals
Machine learning is a subset of artificial intelligence that enables computers to learn.
It involves algorithms that can identify patterns in data and make predictions.
Common types include supervised learning, unsupervised learning, and reinforcement learning.
Applications include image recognition, natural language processing, and recommendation systems.

Page 3
Data Science Applications
Data science combines statistics, programming, and domain expertise to extract insights.
It involves collecting, cleaning, analyzing, and visualizing data.
Tools include Python, R, SQL, and various visualization libraries.
The field is growing rapidly with applications in business, healthcare, and research."""
        
        with open(text_path, 'w') as f:
            f.write(content)
        
        return text_path


if __name__ == "__main__":
    # Run the test
    asyncio.run(test_mock_mode())
