# AI Quiz Generator

A modern, GenZ-friendly personalized quiz generator built with Next.js and Ollama AI. Features adaptive difficulty, beautiful glassmorphism UI, and AI-powered feedback.

## ✨ Features

- **🎯 Personalized Quizzes**: Generate quizzes on any topic with AI
- **🧠 Adaptive Difficulty**: Questions adjust based on your performance
- **🎨 Modern UI**: Glassmorphism design with smooth animations
- **📱 Responsive**: Works perfectly on all devices
- **🎉 Interactive Feedback**: Get personalized AI feedback after each quiz
- **⚡ Real-time Progress**: Track your progress with animated progress bars
- **🎊 Confetti Celebrations**: Celebrate your achievements with confetti animations

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Ollama (for AI-powered quiz generation)

### Installation

1. **Clone and navigate to the project:**
   ```bash
   cd AI_QUIZ_GENERATOR
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install and setup Ollama:**
   ```bash
   # Download and install Ollama from https://ollama.ai
   # Then pull a model (e.g., llama2)
   ollama pull llama2
   ```

4. **Start Ollama:**
   ```bash
   ollama serve
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎮 How to Use

1. **Landing Page**: Click "Start Quiz" to begin
2. **Quiz Setup**: 
   - Enter your desired topic (e.g., "JavaScript", "History", "Science")
   - Select your skill level (Beginner, Intermediate, Advanced)
   - Choose number of questions (3-20)
3. **Take Quiz**: Answer questions one by one with adaptive difficulty
4. **View Results**: See your score, get AI feedback, and celebrate with confetti!

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Pure CSS with modern animations and glassmorphism
- **AI**: Ollama (local LLM integration)
- **Animations**: CSS animations + canvas-confetti
- **TypeScript**: Full type safety
- **Responsive**: Mobile-first design

## 🎨 Design Features

- **Glassmorphism Cards**: Beautiful frosted glass effect
- **Gradient Backgrounds**: Dynamic animated gradients
- **Floating Blobs**: Subtle animated background elements
- **Smooth Transitions**: 60fps animations throughout
- **Neon Effects**: Glowing hover states and focus effects
- **GenZ Aesthetic**: Modern, clean, and engaging design

## 🔧 Configuration

### Ollama Models

The app is configured to use `llama2` by default. You can change this in the API routes:

```typescript
// In app/api/generate-quiz/route.ts and app/api/generate-feedback/route.ts
model: 'llama2' // Change to any model you have installed
```

### Available Models

- `llama2` - Good balance of speed and quality
- `llama2:7b` - Faster, smaller model
- `llama2:13b` - Slower, higher quality
- `mistral` - Alternative model
- `codellama` - Great for programming topics

### Customization

You can customize:
- Colors in `app/globals.css` (CSS variables)
- Animations and transitions
- Quiz generation prompts in API routes
- UI components in the `components/` directory

## 📁 Project Structure

```
AI_QUIZ_GENERATOR/
├── app/
│   ├── api/
│   │   ├── generate-quiz/     # Quiz generation API
│   │   └── generate-feedback/ # Feedback generation API
│   ├── quiz-setup/           # Quiz configuration page
│   ├── quiz/                 # Quiz taking page
│   ├── results/              # Results and feedback page
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Landing page
├── components/
│   ├── Navbar.tsx            # Navigation component
│   ├── ProgressBar.tsx       # Progress tracking
│   ├── QuizCard.tsx          # Question display
│   └── ResultCard.tsx        # Results display
├── package.json
└── README.md
```

## 🎯 API Endpoints

### Generate Quiz
- **POST** `/api/generate-quiz`
- **Body**: `{ topic, skillLevel, numberOfQuestions }`
- **Returns**: Quiz questions with options

### Generate Feedback
- **POST** `/api/generate-feedback`
- **Body**: `{ score, totalQuestions, topic, skillLevel, correctAnswers, incorrectAnswers }`
- **Returns**: Personalized feedback

## 🐛 Troubleshooting

### Ollama Not Running
If you see fallback questions, make sure:
1. Ollama is installed and running
2. You have a model pulled (e.g., `ollama pull llama2`)
3. Ollama is accessible at `http://localhost:11434`

### Build Issues
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Port Issues
If port 3000 is busy:
```bash
npm run dev -- -p 3001
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with Next.js and Ollama
- Inspired by modern GenZ design trends
- Confetti animations by canvas-confetti
- Icons from Heroicons

---

**Happy Quizzing! 🎉**
