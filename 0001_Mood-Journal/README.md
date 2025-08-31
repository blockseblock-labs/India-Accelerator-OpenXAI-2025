📝 Mood Journal: AI-Powered Wellness Tracker
A modern, private, and secure journaling application built with Next.js 14 and TypeScript. Track your daily mood, gain insights from AI-powered sentiment analysis, and understand your emotional patterns over time.
This repository contains the code for Phase 1 (MVP) of the Mood Journal application.
✨ Features
 * Secure User Accounts: Sign up and log in to keep your journal entries private and synced.
 * Daily Mood & Journal Entry: Quickly log your mood with an intuitive emoji scale and write about your day.
 * AI Sentiment Analysis: Go beyond emojis. Our integrated AI analyzes your writing to reveal deeper emotional context.
 * Mood History: A clean, chronological view of your past entries to track your emotional journey.
 * 100% Local & Private: All data and AI processing happen on your machine. Nothing is sent to the cloud.
🛠️ Tech Stack
 * Framework: Next.js 14 (App Router)
 * Language: TypeScript
 * Styling: Tailwind CSS
 * Local AI: Ollama with Llama 3
🚀 Getting Started
Follow these steps to get the development environment running on your local machine.
Prerequisites
 * Node.js v18.17 or later
 * Ollama installed and running.
Installation
 * Clone the repository:
   git clone https://github.com/your-username/0001_Mood-Journal.git
cd 0001_Mood-Journal

 * Install dependencies:
   npm install

 * Pull the AI model:
   You need the llama3 model for sentiment analysis.
   ollama pull llama3

 * Run the development server:
   npm run dev

 * Open your browser and navigate to http://localhost:3000.
🤖 How the AI Works
The app uses a local instance of Ollama to perform sentiment analysis.
 * When a user submits a journal entry, the text is sent to a local API route (/api/mood-checker).
 * This route communicates with the Ollama service running on your machine.
 * The llama3 model analyzes the text and returns a structured JSON object with a sentiment score and key emotional indicators.
 * This response is then displayed to the user and stored with their journal entry.
📁 Project Structure
0001_Mood-Journal/
├── app/                  # Next.js 14 App Router
│   ├── api/              # API Routes
│   │   └── mood/
│   │       └── route.ts  # Handles AI sentiment analysis
│   ├── (auth)/           # Authentication routes (sign-in, sign-up)
│   ├── (dashboard)/      # Protected app routes
│   │   ├── journal/      # Main journal interface
│   │   └── history/      # Mood history page
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Public landing page
├── components/           # Shared React components
├── lib/                  # Helper functions, utilities, AI logic
├── types/                # Custom TypeScript type definitions
├── tsconfig.json         # TypeScript configuration
└── tailwind.config.ts    # Tailwind CSS configuration

🎯 Project Roadmap
This project is the foundational MVP. Future enhancements will build upon this base to create a comprehensive wellness tool.
 * [x] Phase 1: Core Journaling & Local AI
 * [ ] Phase 2: AI Insights & Visualization: Add charts and graphs to visualize mood trends and identify triggers.
 * [ ] Phase 3: Community & Peer Support: Implement an anonymous, moderated forum.
 * [ ] Phase 4: Professional Help Integration: Build a directory and booking system for licensed therapists.
Happy Journaling! 📖✨