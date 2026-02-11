# Todo - AI Powered Task Assistant

A futuristic, AI-powered productivity assistant that helps you manage tasks, plan your day, and stay motivated with a sleek, cyberpunk-inspired interface.

## Description

Todo is an intelligent task management application that combines the power of AI conversation with productivity tools. The app features a beautiful glassmorphism design with dynamic backgrounds, motivational quotes, and seamless light/dark mode switching. Whether you need to create task lists, plan your daily schedule, set goals, or just have a productive conversation, Todo is your personal AI assistant.

## Features

- **🤖 AI-Powered Chatbot**: Intelligent conversation with streaming responses and real-time typing indicators
- **📝 Create and Manage Tasks**: Organize your work with smart task creation and management
- **📅 Plan Daily Schedule**: Get help planning your day and organizing priorities  
- **🎯 Set Goals**: Define and track your personal and professional objectives
- **✨ Motivational Quotes**: Dynamic funny and inspirational quotes that change on each visit
- **🌙 Light & Dark Mode**: Beautiful theme switching with animated background effects
- **📱 Mobile Responsive**: Optimized experience across all devices with touch-friendly interactions
- **⌨️ Keyboard Shortcuts**: Command palette (Ctrl+K) with quick actions
- **💾 Persistent Chat History**: Conversations saved in localStorage across sessions
- **🎨 Glassmorphism UI**: Modern design with blur effects and neon accents

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS v4, CSS Animations
- **AI Integration**: Ollama API with streaming support
- **State Management**: React Hooks, localStorage persistence
- **Animations**: Framer Motion, CSS keyframes
- **Icons**: Lucide React
- **Fonts**: Space Grotesk, DM Sans

## Installation

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/yourusername/todo-ai-assistant.git
   cd todo-ai-assistant
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Start the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Open your browser**
   Navigate to `http://localhost:3000` to see the application.

## Usage

### Getting Started
1. **Start a Conversation**: Type your message in the input field at the bottom
2. **Use Quick Actions**: Click on suggested actions like "Create task list", "Plan my day", or "Set goals"
3. **Command Palette**: Press `Ctrl+K` (or `Cmd+K` on Mac) to open the command palette for quick actions
4. **Theme Switching**: Toggle between light and dark modes using the theme button in the header

### Productivity Features
- **Task Management**: Ask the AI to help create, organize, or prioritize your tasks
- **Daily Planning**: Get assistance with scheduling and time management
- **Goal Setting**: Define short-term and long-term objectives with AI guidance
- **Motivational Support**: Enjoy rotating quotes and positive reinforcement

### Keyboard Shortcuts
- `Ctrl+K` / `Cmd+K`: Open command palette
- `Ctrl+L` / `Cmd+L`: Clear chat history
- `Ctrl+D` / `Cmd+D`: Toggle dark mode
- `Ctrl+E` / `Cmd+E`: Export conversation

## Customization

### Adding New Quotes
Edit the quotes in `data/motivational-quotes.ts`:
\`\`\`typescript
export const motivationalQuotes = [
  "Your custom quote here! 🚀",
  // Add more quotes...
];
\`\`\`

### Modifying Themes
Update color schemes in `app/globals.css`:
\`\`\`css
:root {
  --primary: your-color-here;
  --accent: your-accent-color;
}
\`\`\`

### Customizing AI Responses
Modify the Ollama integration in `utils/ollamaClient.ts` and `app/api/chat/route.ts` to adjust AI behavior or switch to different models.

### Adding New Quick Actions
Update the suggestions in `components/smart-suggestions.tsx`:
\`\`\`typescript
const suggestions = [
  { text: "Your custom action", icon: YourIcon },
  // Add more suggestions...
];
\`\`\`

## Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** and test thoroughly
4. **Commit your changes**: `git commit -m 'Add amazing feature'`
5. **Push to the branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style and conventions
- Add comments for complex logic
- Test your changes across different screen sizes
- Ensure accessibility standards are maintained

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using Next.js and AI**

For questions or support, please open an issue on GitHub.
