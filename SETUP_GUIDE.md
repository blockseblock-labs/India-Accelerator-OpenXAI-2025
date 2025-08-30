# OpenXAI Accelerator - Setup Guide

## ✅ Setup Status: COMPLETE

Your development environment has been successfully set up! Here's what's been configured:

### Prerequisites Check ✅
- **Node.js**: v24.5.0 (installed)
- **npm**: v11.5.1 (installed) 
- **Ollama**: v0.11.7 (installed)
- **AI Model**: llama3:latest (4.7 GB, already downloaded)

### Current Setup Status
1. ✅ Ollama service is running on `http://localhost:11434`
2. ✅ Next.js development server is running on `http://localhost:3000`
3. ✅ Symptom Checker Chatbot dependencies installed
4. ✅ Configuration files updated and optimized

## Quick Start Commands

### To start the development environment:
```bash
# Start Ollama service (if not already running)
ollama serve &

# Navigate to project and start development server
cd "Sympton checker chatbot"
npm run dev
```

### To test Ollama AI model:
```bash
# Test if llama3 is working
ollama run llama3 "Hello, how are you?"
```

## Project Structure
- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Ollama with llama3 model
- **API**: Next.js API routes for symptom checking

## Key Files
- `package.json` - Project dependencies and scripts
- `next.config.mjs` - Next.js configuration (updated for v14)
- `app/api/symptom-checker/route.ts` - Main AI endpoint
- `ollama-model.txt` - Model configuration and recommendations

## Next Steps

1. **Open the application**: Visit http://localhost:3000 in your browser
2. **Test the symptom checker**: Interact with the chatbot interface
3. **Explore the code**: Review the API routes and components
4. **Customize**: Modify the model or add new features as needed

## Troubleshooting

### If Ollama service stops:
```bash
# Restart Ollama
ollama serve &
```

### If development server stops:
```bash
cd "Sympton checker chatbot"
npm run dev
```

### Common Issues:
- **Port 3000 busy**: Use `npm run dev -- -p 3001` to use a different port
- **Ollama connection issues**: Ensure Ollama is running on port 11434
- **Model not found**: Run `ollama pull llama3` to download the model

## Important Notes
- The application uses llama3 by default (recommended for this project)
- Always consult healthcare professionals for medical advice
- The AI provides informational guidance only

## Development Tips
- Use `npm run lint` to check code quality
- Use `npm run build` to create production build
- Check browser console for any runtime errors
- Monitor terminal for server logs and AI responses

Your development environment is now ready for building AI-powered applications! 🚀
