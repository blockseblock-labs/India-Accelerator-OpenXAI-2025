# Ollama Setup Guide for FairPersona

This guide will help you set up Ollama with Llama3 for FairPersona's AI-powered features.

## 🚀 Quick Setup

### 1. Install Ollama

#### macOS/Linux:
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

#### Windows:
1. Download from [ollama.ai](https://ollama.ai)
2. Run the installer
3. Restart your terminal

### 2. Install Llama3 Model
```bash
# Pull the Llama3 model (this will download ~4GB)
ollama pull llama3

# Verify installation
ollama list
```

### 3. Start Ollama Server
```bash
# Start the Ollama server (keep this running)
ollama serve
```

The server will run on `http://localhost:11434` by default.

## 🔧 Configuration

### Environment Variables
Add these to your `.env` file:
```env
VITE_OLLAMA_BASE_URL=http://localhost:11434
VITE_OLLAMA_MODEL=llama3
```

### Alternative Models
You can use other models by changing the `VITE_OLLAMA_MODEL`:
```bash
# Install other models
ollama pull llama3:8b
ollama pull llama3:70b
ollama pull codellama
ollama pull mistral

# Update .env
VITE_OLLAMA_MODEL=llama3:8b
```

## 🧪 Testing Ollama Integration

### 1. Test Basic Connection
```bash
curl http://localhost:11434/api/tags
```

### 2. Test Chat Functionality
```bash
curl http://localhost:11434/api/chat -d '{
  "model": "llama3",
  "messages": [
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ],
  "stream": false
}'
```

### 3. In FairPersona App
1. Start the development server: `npm run dev`
2. Go to AI Chat page
3. Look for "Llama3 via Ollama" in the header
4. Green dot = Connected, Red dot = Offline

## 🔍 Troubleshooting

### Ollama Not Starting
```bash
# Check if Ollama is running
ps aux | grep ollama

# Kill existing processes
pkill ollama

# Restart Ollama
ollama serve
```

### Model Not Found
```bash
# List installed models
ollama list

# Pull missing model
ollama pull llama3
```

### Connection Issues
```bash
# Check port availability
lsof -i :11434

# Try different port
OLLAMA_HOST=0.0.0.0:11435 ollama serve
```

### CORS Issues (if any)
```bash
# Set CORS headers (if needed)
OLLAMA_ORIGINS="http://localhost:3000,http://localhost:5173" ollama serve
```

## 🎯 FairPersona Features Using Ollama

### 1. AI Chat Assistant
- Real-time conversations with Llama3
- Context-aware responses about FairPersona
- Specialized knowledge in AI fairness and Web3

### 2. Dynamic Test Generation
- AI-generated skill test questions
- Adaptive difficulty based on skill level
- Non-repetitive question sets

### 3. Answer Evaluation
- Intelligent grading of open-ended answers
- Detailed feedback and scoring
- Context-aware evaluation

## 📊 Performance Tips

### 1. Model Selection
- **llama3:8b** - Faster, good for chat
- **llama3:70b** - Slower, better quality
- **codellama** - Best for code evaluation

### 2. Optimization
```bash
# Use GPU acceleration (if available)
ollama pull llama3:8b-q4_0  # Quantized version

# Adjust context window
# Add to model config: "num_ctx": 2048
```

### 3. Memory Management
```bash
# Monitor Ollama memory usage
ollama ps

# Unload models when not needed
ollama stop llama3
```

## 🔐 Security Considerations

### 1. Local Only
- Ollama runs locally by default
- No data sent to external APIs
- Complete privacy for user interactions

### 2. Network Access
```bash
# Restrict to localhost only (default)
OLLAMA_HOST=127.0.0.1:11434 ollama serve

# Allow network access (if needed)
OLLAMA_HOST=0.0.0.0:11434 ollama serve
```

## 🚀 Production Deployment

### 1. Docker Setup
```dockerfile
FROM ollama/ollama:latest

# Pull model during build
RUN ollama pull llama3

# Expose port
EXPOSE 11434

# Start server
CMD ["ollama", "serve"]
```

### 2. Environment Variables
```env
# Production settings
VITE_OLLAMA_BASE_URL=https://your-ollama-server.com
VITE_OLLAMA_MODEL=llama3
```

## 📱 Mobile Considerations

For mobile deployment:
1. Host Ollama on a server
2. Update `VITE_OLLAMA_BASE_URL` to server URL
3. Ensure HTTPS for production
4. Consider model size for response times

## 🎉 Success!

Once set up correctly, you'll see:
- ✅ Green connection indicator in chat
- ✅ "Llama3 via Ollama" in chat header
- ✅ Real AI responses instead of mock data
- ✅ Dynamic test question generation
- ✅ Intelligent answer evaluation

Your FairPersona app is now powered by local Llama3! 🦙✨