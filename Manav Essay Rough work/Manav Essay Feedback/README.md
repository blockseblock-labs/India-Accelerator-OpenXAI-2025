# Essay Feedback Tool

## Overview
This is a full-stack Essay Feedback Tool (Node.js backend + React frontend).
The app analyzes essays for grammar, structure, and tone. It can use a local LLaMA-style model
(via `llama-cpp-python`) or run in demo mode (no model) for testing.

IMPORTANT:
- I cannot provide or bypass any paid API keys. If you want a hosted API (OpenAI/Hugging Face), you'll need your own key.
- This project *can* use a local Llama-compatible model (ggml weights) with `llama-cpp-python` — no remote key required.

## Project structure
- backend/      (Node.js + Express)
  - server.js
  - package.json
  - analyze.py   (invoked by server; uses llama-cpp-python if available)
- frontend/     (React + Vite)
  - package.json
  - index.html
  - src/
    - main.jsx
    - App.jsx
    - components/Editor.jsx
    - styles.css

## Quick start (Local LLaMA using llama-cpp-python)
1. Install Python (3.10+) and pip.
2. Create a virtualenv and install dependencies:
   ```
   python -m venv .venv
   source .venv/bin/activate    # on Windows: .venv\Scripts\activate
   pip install "llama-cpp-python" flask
   ```
3. Obtain a LLaMA-compatible ggml model (for example `ggml-model-q4_0.bin`) and set environment variable:
   ```
   export MODEL_PATH=/path/to/ggml-model.bin
   ```
   (On Windows use `set`.)
4. Backend:
   ```
   cd backend
   npm install
   node server.js
   ```
   The backend will call `python analyze.py` to run the model.
5. Frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Open the URL shown by Vite (usually http://localhost:5173).

## Demo / No-model mode
If you don't have a local model, the backend will still run and return a demo analysis (mocked).

## Notes
- Running large LLaMA-style models requires substantial RAM/VRAM.
- If you prefer to use a hosted API (OpenAI, Hugging Face), update `backend/server.js` to call that API with your key.

Enjoy! 🎉
