# Study Notes Generator

A local-first web application for generating study notes from PDF documents.

## Features

- Upload PDF documents for processing
- Generate structured study notes
- View and manage generated notes
- Regenerate notes with different parameters
- Local-first architecture with optional Ollama integration

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- React Router for navigation
- pdf.js for PDF processing

### Backend
- Python 3.11
- FastAPI for API development
- Uvicorn for ASGI server
- Poetry for dependency management

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Poetry (recommended) or pip

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd study-notes-generator
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd backend
   poetry install
   # Or with pip:
   # pip install -r requirements.txt
   ```

### Development

#### Option 1: Run Both Services Concurrently
```bash
# From project root
chmod +x scripts/dev.sh
./scripts/dev.sh
```

#### Option 2: Run Services Separately

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will be available at: http://localhost:3000

**Terminal 2 - Backend:**
```bash
cd backend
poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000
# Or with pip:
# uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Backend API will be available at: http://localhost:8000
API documentation at: http://localhost:8000/docs

### Docker Development

1. **Copy environment file**
   ```bash
   cp .env.example .env
   ```

2. **Start all services**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Optional: Enable Ollama Service

To use local LLM processing with Ollama:

1. **Install Ollama** (https://ollama.ai/)
2. **Uncomment Ollama service** in `docker-compose.yml`
3. **Set OLLAMA_BASE_URL** in your `.env` file
4. **Restart the stack**

## Project Structure

```
study-notes-generator/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── utils/          # Utility functions
│   │   └── __tests__/      # Frontend tests
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── backend/                # FastAPI backend application
│   ├── app/               # Application modules
│   ├── tests/             # Backend tests
│   └── pyproject.toml     # Python dependencies
├── scripts/               # Development scripts
├── example/               # Sample files
├── docker-compose.yml     # Docker services configuration
├── .env.example          # Environment variables template
└── README.md             # This file
```

## API Endpoints

### File Upload
- `POST /api/upload` - Upload PDF file for processing
  - **Request**: Multipart form with PDF file
  - **Response**: `{id: "uuid", status: "queued", message: "..."}`

### Status & Results
- `GET /api/status/{id}` - Get processing status with progress
  - **Response**: `{id: "uuid", status: "processing|completed|failed", progress: 0-100, ...}`
- `GET /api/result/{id}` - Get generated notes and metadata
  - **Response**: `{id: "uuid", status: "completed", notes: [...], chunk_summaries: [...], ...}`
- `GET /api/download/{id}` - Download result markdown file

### Regeneration
- `POST /api/regenerate/{id}` - Regenerate notes for completed task
  - **Response**: `{message: "...", task_id: "uuid"}`

### Health & Info
- `GET /health` - Health check with Ollama status
- `GET /docs` - Interactive API documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

### Application Configuration
- `API_PORT` - Backend API port (default: 8000)
- `FRONTEND_PORT` - Frontend dev server port (default: 3000)

### Ollama Integration
- `OLLAMA_BASE_URL` - Ollama service URL (default: http://localhost:11434)
- `OLLAMA_PREDICT_PATH` - Ollama API endpoint (default: /api/generate)
- `OLLAMA_MODEL` - Model name to use (default: llama2)
- `OLLAMA_MOCK` - Enable mock mode for testing (default: false)

### PDF Processing
- `MAX_PAGES` - Maximum PDF pages to process (default: 400)
- `CHUNK_SIZE` - Text chunk size in tokens (default: 1000)
- `CHUNK_OVERLAP` - Chunk overlap size in tokens (default: 150)
- `MIN_TEXT_LENGTH` - Minimum text length before OCR (default: 15)
- `MAX_RETRIES` - Maximum retry attempts for failed chunks (default: 2)
- `CHUNK_PROCESSING_TIMEOUT` - Timeout for chunk processing in seconds (default: 300)

### File Storage
- `DATA_DIR` - Base data directory (default: data)
- `UPLOADS_DIR` - Uploads directory (default: data/uploads)

### OCR Configuration
- `TESSERACT_CMD` - Tesseract executable path (default: /usr/bin/tesseract)

## Testing

### Frontend Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
cd backend
poetry run pytest
# Or with pip:
# pytest

# Test mock mode
python test_mock_mode.py

# Run specific test files
poetry run pytest tests/test_chunker.py
poetry run pytest tests/test_ollama_client.py
```

## Development

### Code Formatting

**Frontend:**
```bash
cd frontend
npm run format    # Prettier
npm run lint      # ESLint
```

**Backend:**
```bash
cd backend
poetry run black .    # Code formatting
poetry run ruff check # Linting
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Code of Conduct

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) to keep our community approachable and respectable.
