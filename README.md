# 📚 Studious AI

Studious AI is a Next.js project designed to build AI-powered educational applications. It combines three interactive learning tools — Flashcard Maker, Quiz Generator, and Ask-Me Study Buddy — into a single, easy-to-use platform for students and self-learners.


## ✨ Features

### 🃏 Flashcard Maker
- **AI-Powered Flashcards**: Convert your notes into interactive flashcards automatically
- **Review Mode**: Flip cards and test your memory with instant hints
- **Bulk Creation**: Generate multiple flashcards from large text blocks in one click

### 📝 Quiz Generator
- **Smart Quiz Creation**: Paste text and get AI-generated quizzes instantly
- **Multiple Choice & Explanations**: Each question includes answers and AI-provided explanations
- **Instant Feedback**: Track your learning and see results immediately

### 🤖 Ask-Me Study Buddy
- **AI Study Partner**: Ask questions and receive clear, contextual answers
- **Interactive Learning**: Follow up for deeper understanding or clarifications
- **Subject Agnostic**: Works across any topic or subject for flexible study


## 🚀 Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   ├── flashcards/
│   │   │   └── route.ts          # Flashcard generation endpoint
│   │   ├── quiz/
│   │   │   └── route.ts          # Quiz generation endpoint
│   │   └── study-buddy/
│   │       └── route.ts          # Study buddy chat endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout component
│   └── page.tsx                  # Main interface with all features
├── package.json                  # Dependencies and scripts
└── tsconfig.json                 # TypeScript configuration
```

## 🎯 How to Use 

### Flashcards 
1. Go to the Flashcards tab
2. Paste your notes
3. Click **Generate Flashcards**
4. Flip and study your flashcards

### Quiz 
1. Open the Quiz tab
2. Paste your text or notes
3. Click **Create Quiz**
4. Answer questions and check your score

### Study Buddy 
1. Navigate to Study Buddy
2. Ask your question
3. Get AI-powered explanations

### Pomodoro 
1. Open the Pomodoro tab
2. Start a session to begin focus time
3. Take structured breaks

---

## 🤖 AI Model

Studious AI uses **Ollama** with the `llama3.2:1b` model.
Make sure Ollama is installed and the model is available:
bash ollama pull llama3.2:1b
---

## 🛠 Dependencies 
* Next.js 14 (React framework)
* TypeScript (type safety)
* Tailwind CSS (styling)
* Ollama (local AI integration)
---

## 📖 Use Cases

- **Students**: Transform notes into structured study materials
- **Teachers**: Generate quizzes and educational content for class
- **Self-learners**: Get AI guidance and explanations on any topic
- **Exam Preparation**: Practice efficiently with quizzes and study exercises

## 🔮 Future Improvements

- **Progress Tracking**: Monitor study sessions and learning milestones
- **Automatic Summarization**: Condense notes into key points
- **Goal Setting & Reminders**: Set study goals and get notifications
- **Focus Mode**: Study with background music and distraction-free interface
- **Daily Mini-Challenges**: Short exercises to reinforce learning consistently
