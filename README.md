# 🧠 AI Mood Journal with Ollama

A powerful mental wellness application that helps you track your emotions, discover patterns, and improve your wellbeing using AI insights powered by Ollama.

## ✨ Features

- **Daily Mood Tracking**: Rate your mood on a 1-10 scale with beautiful visual feedback
- **Emotion Tagging**: Select from 17 different emotions to describe your feelings
- **AI-Powered Insights**: Get personalized insights and recommendations from AI analysis
- **Sentiment Analysis**: Automatic sentiment detection for your journal entries
- **Trend Visualization**: Track mood patterns and improvements over time
- **Mental Wellness Focus**: Designed specifically for mental health monitoring
- **Privacy-First**: All AI processing happens locally with Ollama - your data stays private
- **Beautiful UI**: Modern, calming interface designed for daily use

## 🚀 Quick Start

### Prerequisites

1. **Install Ollama**: Download and install from [ollama.ai](https://ollama.ai)
2. **Pull a Model**: Run `ollama pull llama2` in your terminal
3. **Node.js**: Make sure you have Node.js 18+ installed

### Installation

1. Clone or download this project
2. Navigate to the project directory:
   ```bash
   cd REALTIME-CHAT/nextjs-app
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start Ollama server (in a separate terminal):
   ```bash
   ollama serve
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📱 How to Use

### Daily Journaling
1. **Set Your Mood**: Use the slider to rate your current mood (1-10)
2. **Tag Emotions**: Select emotions that describe how you're feeling
3. **Write Your Entry**: Share what happened, how you feel, or what you're grateful for
4. **Get AI Insights**: The AI analyzes your entry and provides supportive feedback
5. **Track Progress**: View your mood timeline and patterns

### Features Overview

#### 📝 Journal Tab
- Mood rating slider with emoji feedback
- Emotion selection with 17 options (Happy, Sad, Anxious, Calm, etc.)
- Free-form text entry for detailed thoughts
- AI analysis with personalized insights
- Recent entries history with sentiment indicators

#### 🧠 AI Insights Tab
- Average mood calculation
- Mood trend analysis (improving/declining/stable)
- Dominant emotions identification
- Personalized recommendations
- Wellness suggestions based on your patterns

#### 📊 Trends Tab
- Visual mood timeline
- Emotion frequency analysis
- Pattern recognition
- Progress tracking over time

## 🎯 Mental Wellness Benefits

### Emotional Awareness
- **Self-Reflection**: Daily journaling promotes mindfulness
- **Pattern Recognition**: Identify triggers and positive influences
- **Emotional Intelligence**: Better understanding of your feelings

### AI-Powered Support
- **Personalized Insights**: Tailored feedback based on your entries
- **Supportive Guidance**: Compassionate, non-judgmental responses
- **Actionable Suggestions**: Practical wellness recommendations

### Progress Tracking
- **Mood Trends**: Visualize improvements over time
- **Goal Setting**: Use insights to set mental health goals
- **Motivation**: See progress to stay motivated

## 🔧 Technical Features

### AI Analysis
- **Sentiment Analysis**: Automatic positive/negative/neutral classification
- **Trend Detection**: Compares recent entries to identify patterns
- **Contextual Insights**: AI considers previous entries for personalized feedback
- **Recommendation Engine**: Suggests activities based on mood and emotions

### Data Privacy
- **Local Processing**: All AI analysis happens locally with Ollama
- **No External APIs**: Your personal data never leaves your device
- **Local Storage**: Entries saved in browser's local storage
- **Open Source**: Transparent, auditable code

## 📁 Project Structure

```
nextjs-app/
├── app/
│   ├── api/
│   │   ├── mood-analysis/route.ts  # AI mood analysis endpoint
│   │   └── chat/route.ts           # General AI chat endpoint
│   ├── globals.css                 # Styling with custom mood slider
│   ├── layout.tsx                  # App layout
│   └── page.tsx                    # Main mood journal interface
├── package.json
└── README.md
```

## 🎨 UI/UX Design

### Visual Design
- **Calming Color Scheme**: Purple to blue gradients for relaxation
- **Mood-Based Colors**: Slider and indicators change color based on mood
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile
- **Accessible**: High contrast, clear typography, keyboard navigation

### User Experience
- **Intuitive Interface**: Simple, clear workflow for daily use
- **Visual Feedback**: Emojis and colors provide immediate mood reflection
- **Progressive Disclosure**: Advanced features revealed as needed
- **Encouraging Design**: Positive, supportive visual language

## 🔒 Privacy & Security

- **100% Local**: No data sent to external servers
- **No Registration**: No accounts, passwords, or personal info required
- **Transparent**: All code is open source and auditable
- **Your Control**: Export or delete your data anytime

## 🤝 Mental Health Resources

While this app provides AI insights, it's not a replacement for professional mental health care. If you're experiencing persistent low moods or mental health concerns:

- Contact a mental health professional
- Call a crisis helpline if you need immediate support
- Reach out to trusted friends, family, or support groups

## 📄 License

This project is open source and available under the MIT License.

---

**Built with ❤️ for mental wellness using Next.js, TypeScript, Tailwind CSS, and Ollama AI**

## 🚀 Getting Started

### Installation

1. Navigate to the nextjs-app directory:
```bash
cd nextjs-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
nextjs-app/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts          # Streaming chat API endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout component
│   └── page.tsx                  # Main chat interface
├── package.json                  # Dependencies and scripts
└── tsconfig.json                 # TypeScript configuration
```

## 💬 Chat Features

The template includes:

- **Streaming Text**: Real-time text streaming for AI responses
- **Chat Interface**: User and assistant message bubbles
- **Message State**: Loading indicators and typing animations
- **Auto-scroll**: Automatic scrolling to latest messages
- **Error Handling**: Graceful error states and retry logic

### Chat Interface

The chat component provides:

1. **Message Input**: Multi-line text area with send button
2. **Message Display**: Styled chat bubbles for user/assistant
3. **Streaming Display**: Real-time text appearance
4. **Loading States**: Animated dots during processing

## 🤖 AI Integration

The template includes a chat API endpoint at `/api/chat` for:

- Streaming text responses
- Conversation context management
- Error handling and recovery
- Customizable AI behavior

### Streaming Implementation

The chat uses:
- **ReadableStream**: For real-time text streaming
- **TextDecoder**: For processing streamed chunks
- **State Management**: React state for message handling

## 🎨 Customization

- Modify chat styling in `page.tsx`
- Adjust streaming behavior in API route
- Add message formatting and markdown
- Extend with file uploads or images
- Customize AI response behavior

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🛠️ Technologies

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and better DX
- **Tailwind CSS** - Utility-first CSS framework
- **Streaming API** - Real-time text streaming
- **React Hooks** - State management
- **Lucide React** - Beautiful icons

## 🔧 Chat Configuration

The chat interface supports:
- Multi-line input with Shift+Enter
- Auto-expanding text areas
- Keyboard shortcuts (Enter to send)
- Responsive design for mobile/desktop

Build amazing conversational AI experiences! 💬 