# Study Notes Generator Backend

A FastAPI-based backend service for generating structured study notes from PDF documents using Ollama for local LLM processing.

## Features

- **PDF Processing**: Extract text from PDFs with OCR fallback for image-based content
- **Intelligent Chunking**: Token-based text chunking with configurable overlap
- **Local LLM Integration**: Ollama client for local language model inference
- **Structured Summarization**: Multi-stage processing with verification
- **Background Processing**: Asynchronous document processing with status tracking
- **Comprehensive Logging**: Per-task logging with detailed processing information

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   PDF Upload    │───▶│  Text Extraction│───▶│   Chunking      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Final Notes   │◀───│   Aggregation   │◀───│  Chunk Summary  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
                                              ┌─────────────────┐
                                              │   Verification  │
                                              └─────────────────┘
```

## API Endpoints

### File Upload
- **POST** `/api/upload` - Upload PDF file for processing
  - **Request**: Multipart form with PDF file
  - **Response**: `{id: "uuid", status: "queued", message: "..."}`

### Status & Results
- **GET** `/api/status/{id}` - Get processing status
  - **Response**: `{id: "uuid", status: "processing|completed|failed", progress: 0-100, ...}`
- **GET** `/api/result/{id}` - Get generated notes
  - **Response**: `{id: "uuid", status: "completed", notes: [...], ...}`
- **GET** `/api/download/{id}` - Download result markdown file

### Regeneration
- **POST** `/api/regenerate/{id}` - Regenerate notes for completed task
  - **Response**: `{message: "...", task_id: "uuid"}`

### Health & Info
- **GET** `/health` - Health check with Ollama status
- **GET** `/docs` - Interactive API documentation

## Configuration

### Environment Variables

```bash
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_PREDICT_PATH=/api/generate
OLLAMA_MODEL=llama2
OLLAMA_MOCK=false

# Processing Configuration
MAX_PAGES=400
CHUNK_SIZE=1000
CHUNK_OVERLAP=150
MIN_TEXT_LENGTH=15
MAX_RETRIES=2
CHUNK_PROCESSING_TIMEOUT=300

# File Storage
DATA_DIR=data
UPLOADS_DIR=data/uploads

# OCR Configuration
TESSERACT_CMD=/usr/bin/tesseract
```

## Installation

### Prerequisites
- Python 3.11+
- Poetry (recommended) or pip
- Tesseract OCR (for image-based PDFs)
- Ollama (optional, for real LLM processing)

### Setup

1. **Install dependencies**:
   ```bash
   poetry install
   # Or with pip:
   # pip install -r requirements.txt
   ```

2. **Install Tesseract**:
   ```bash
   # Ubuntu/Debian
   sudo apt-get install tesseract-ocr tesseract-ocr-eng
   
   # macOS
   brew install tesseract
   
   # Windows
   # Download from https://github.com/UB-Mannheim/tesseract/wiki
   ```

3. **Configure environment**:
   ```bash
   cp ../env.example .env
   # Edit .env with your settings
   ```

## Usage

### Development Mode

```bash
# Start the server
poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Or with pip:
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Mock Mode Testing

```bash
# Set mock mode in .env
OLLAMA_MOCK=true

# Run test script
python test_mock_mode.py
```

### Docker

```bash
# Build and run
docker build -t study-notes-backend .
docker run -p 8000:8000 study-notes-backend
```

## Processing Pipeline

### 1. Text Extraction
- Uses PyMuPDF (fitz) for primary text extraction
- Falls back to pdfplumber if PyMuPDF fails
- Applies Tesseract OCR for pages with insufficient text (< 15 characters)

### 2. Chunking
- Token-based chunking with configurable size and overlap
- Uses tiktoken for accurate token counting (with character-based fallback)
- Preserves page mapping and extracts first 8 words for source tracking

### 3. Summarization
- Per-chunk summarization using Ollama
- Structured prompts for consistent output
- Retry logic with configurable attempts

### 4. Verification
- Claims verification against original text
- Marks statements as supported/unsupported
- Stores verification results with summaries

### 5. Aggregation
- Combines chunk summaries into final notes
- Eliminates redundancy and organizes information
- Final verification pass for accuracy

## File Structure

```
data/uploads/{task_id}/
├── original.pdf              # Original uploaded file
├── pages/                    # Extracted page texts
│   ├── 1.txt
│   ├── 2.txt
│   └── ...
├── chunks/                   # Text chunks
│   ├── chunk_0.json
│   ├── chunk_1.json
│   └── ...
├── result.md                 # Final markdown notes
├── result.json               # Structured result data
├── chunk_summaries.json      # All chunk summaries
└── process.log               # Processing log
```

## Testing

### Unit Tests
```bash
# Run all tests
poetry run pytest

# Run specific test file
poetry run pytest tests/test_chunker.py

# Run with coverage
poetry run pytest --cov=app
```

### Integration Tests
```bash
# Test mock mode
python test_mock_mode.py

# Test with real Ollama (requires Ollama running)
OLLAMA_MOCK=false python test_mock_mode.py
```

## Example API Usage

### Upload and Process PDF
```bash
# Upload file
curl -X POST "http://localhost:8000/api/upload" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@document.pdf"

# Response: {"id": "uuid", "status": "queued", "message": "..."}

# Check status
curl "http://localhost:8000/api/status/uuid"

# Get results
curl "http://localhost:8000/api/result/uuid"

# Download markdown
curl "http://localhost:8000/api/download/uuid" -o notes.md
```

### Python Client Example
```python
import requests

# Upload file
with open('document.pdf', 'rb') as f:
    response = requests.post(
        'http://localhost:8000/api/upload',
        files={'file': f}
    )
    task_id = response.json()['id']

# Poll for completion
while True:
    status = requests.get(f'http://localhost:8000/api/status/{task_id}').json()
    if status['status'] == 'completed':
        break
    time.sleep(2)

# Get results
result = requests.get(f'http://localhost:8000/api/result/{task_id}').json()
print(result['notes'])
```

## Troubleshooting

### Common Issues

1. **Tesseract not found**:
   - Install Tesseract: `sudo apt-get install tesseract-ocr`
   - Set `TESSERACT_CMD` in environment

2. **Ollama connection failed**:
   - Ensure Ollama is running: `ollama serve`
   - Check `OLLAMA_BASE_URL` in environment
   - Use mock mode for testing: `OLLAMA_MOCK=true`

3. **PDF processing errors**:
   - Check file format (PDF only)
   - Verify file is not corrupted
   - Check logs in `data/uploads/{task_id}/process.log`

4. **Memory issues**:
   - Reduce `MAX_PAGES` or `CHUNK_SIZE`
   - Increase system memory
   - Process smaller documents

### Logs
- Application logs: Check console output
- Task logs: `data/uploads/{task_id}/process.log`
- Log level: Set `LOG_LEVEL=DEBUG` for verbose output

## Performance

### Optimization Tips
- Use SSD storage for better I/O performance
- Increase `CHUNK_SIZE` for fewer API calls (if using real Ollama)
- Reduce `CHUNK_OVERLAP` for faster processing
- Use mock mode for development/testing

### Benchmarks
- Small PDF (10 pages): ~30 seconds (mock mode)
- Medium PDF (50 pages): ~2 minutes (mock mode)
- Large PDF (200 pages): ~8 minutes (mock mode)
- Real Ollama processing: 2-5x slower depending on model

## Contributing

1. Follow the existing code style (Black + Ruff)
2. Add tests for new features
3. Update documentation
4. Run tests before submitting: `poetry run pytest`

## License

MIT License - see LICENSE file for details.
