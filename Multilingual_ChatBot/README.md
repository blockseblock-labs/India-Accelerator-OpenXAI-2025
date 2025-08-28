## Multilingual Chatbot
# Project Overview

This project is a multilingual chatbot that supports both text and voice input/output. Users can select a target language, speak or type a message, and receive responses in the same language. The backend supports Ollama LLaMA3 models locally, and chat history is persisted in MongoDB.

Key features:

Multilingual responses powered by LLaMA3 (Ollama)

Speech-to-Text (STT) and Text-to-Speech (TTS) support

User authentication using JWT

Chat history stored in MongoDB Atlas


# Prerequisites

Before running the project locally, make sure you have:

Node.js (v20 recommended)

Yarn or npm

MongoDB Atlas account (or local MongoDB instance)

Ollama installed locally with your models (e.g., llama3:latest)

Dependencies

Install dependencies using npm :

# Install dependencies
npm install
# OR
yarn install


Key packages used:

next – for React + SSR

react / react-dom – frontend

jsonwebtoken – JWT authentication

mongodb – MongoDB database connection

lucide-react – icons

dotenv – environment variables

STT/TTS libraries (custom /lib/stt.ts and /lib/tts.ts)

Environment Variables (.env.local)

## Create a file named .env.local at the root of the project and add:

# JWT secret for authentication
JWT_SECRET=your_jwt_secret_here

# MongoDB connection string
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority

# Ollama API settings (if needed)
# For local Ollama serve, no key is needed
OLLAMA_HOST=http://127.0.0.1:11434


Replace <username> and <password> with your MongoDB Atlas credentials.
Ensure Ollama is running locally on port 11434 (ollama serve).

MongoDB Setup

Create a MongoDB Atlas cluster (free tier is enough).

Create a database called chatbot and a collection called messages.

Obtain your connection string and add it to .env.local as MONGODB_URI.

In app/api/messages.ts (or /route.ts for Next.js App Router):

const client = await clientPromise;
const db = client.db("chatbot");
const collection = db.collection("messages");


This ensures messages are stored with timestamps for retrieval and sorting.

Project Structure
/app
  /api
    chat/route.ts          # Chat endpoint (calls Ollama)
    messages/route.ts      # MongoDB message storage
  /components
    ChatWindow.tsx         # Chat UI + voice input/output
    ChatInput.tsx          # Input box component
    MessageBubble.tsx      # Message display
    SignIn.tsx
    SignUp.tsx
/lib
  tts.ts                   # Text-to-speech utility
  stt.ts                   # Speech-to-text utility
.env.local                 # Environment variables
next.config.js
package.json

Running Locally

Start Ollama:

ollama serve


Start Next.js:

npm run dev
# OR
yarn dev


Open http://localhost:3000
 to see your multilingual chatbot.

Workflow & Functionality

/api/chat/route.ts
Handles chat requests, validates JWT, and calls local Ollama to get multilingual responses.

/api/messages/route.ts
Stores and retrieves chat messages from MongoDB.

ChatWindow.tsx
# UI handles:

Sending/receiving messages

STT input (startSTT)

TTS output (speakText) in the selected language

Dark mode and chat history

Important: The system automatically detects the selected language and prompts Ollama to reply in that language.