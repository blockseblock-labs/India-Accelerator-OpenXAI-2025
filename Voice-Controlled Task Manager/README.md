# 🎙️ Voice-Controlled Task Manager

A modern task management application built with Next.js that allows you to manage your tasks using voice commands. The application features natural language processing for task creation, due date management, and task organization.

## ✨ Features

### 🎤 Voice Commands
- **Natural Language Processing**: Add tasks using natural language (e.g., "Remind me to call John tomorrow at 2pm")
- **Speech Recognition**: Built-in microphone support for hands-free task management
- **Smart Parsing**: Automatically extracts due dates and times from your voice input

### 📝 Task Management
- **Add/Edit/Delete Tasks**: Full CRUD operations for task management
- **Due Date & Time**: Set due dates and times for tasks
- **Task Completion**: Mark tasks as complete/incomplete
- **Responsive Design**: Works on both desktop and mobile devices

### 🔔 Notifications
- **Due Date Reminders**: Visual indicators for upcoming and overdue tasks
- **Task Feedback**: Get confirmation when tasks are added, updated, or completed

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with Web Speech API support (Chrome, Edge, Firefox, or Safari)

### Installation

1. Navigate to the project directory:
```bash
cd "nextjs-app"
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to start using the application.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI
- **Date/Time Handling**: date-fns
- **Speech Recognition**: Web Speech API
- **Natural Language Processing**: chrono-node

## 📁 Project Structure

```
nextjs-app/
├── app/
│   ├── components/
│   │   ├── tasks/               # Task management components
│   │   │   ├── components/      # Reusable UI components
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   └── types/           # TypeScript type definitions
│   │   └── VoiceTaskManager.tsx # Main application component
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout component
│   └── page.tsx                  # Main application entry point
├── public/                       # Static assets
├── package.json                  # Dependencies and scripts
└── tsconfig.json                 # TypeScript configuration
```

## 🎯 Usage Examples

### Adding a Task with Voice
1. Click the microphone button 🎤
2. Speak naturally, for example:
   - "Remind me to buy groceries tomorrow at 5pm"
   - "Add a task to finish the report by Friday"
   - "Create a task: Call mom this evening at 7pm"

### Managing Tasks
- **Complete a task**: Click the checkbox next to the task
- **Edit a task**: Click the edit (pencil) icon
- **Delete a task**: Click the delete (trash) icon
- **Set due date**: Use the calendar icon to select a date and time

## 🌟 Advanced Features

### Natural Language Processing
The app uses `chrono-node` to parse natural language dates and times from your voice input. For example:
- "tomorrow at 3pm"
- "next Monday"
- "in 2 hours"
- "end of day"

### Keyboard Shortcuts
- `Ctrl + K` or `Cmd + K`: Focus the task input field
- `Enter`: Submit the current task
- `Escape`: Clear the input field


### Development Scripts

- `npm run dev`: Start the development server
- `npm run build`: Create a production build
- `npm run start`: Start the production server
- `npm run lint`: Run ESLint

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [React Icons](https://react-icons.github.io/react-icons/)

## 🎯 How to Use

### Caption Generator
1. Click on the "Caption Generator" tab
2. Upload an image or paste an image URL
3. Click "Generate Caption"
4. Copy your AI-generated caption for social media

### Mood Checker
1. Select the "Mood Checker" tab
2. Paste a tweet, comment, or any text
3. Click "Check Mood"
4. See the detected emotion with visual feedback

### Hashtag Suggestor
1. Go to the "Hashtag Suggestor" tab
2. Type keywords about your post content
3. Click "Suggest Hashtags"
4. Copy the recommended hashtags

## 🤖 AI Model

This template uses Ollama with the `llama3.2:1b` model for all AI operations. Make sure you have Ollama installed and the model downloaded:

```bash
ollama pull llama3.2:1b
```

## 🎨 Customization

- Modify the UI in `app/page.tsx`
- Adjust AI prompts in the API routes
- Customize styling in `app/globals.css`
- Add more social features by creating new API endpoints

## 🛠 Dependencies

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Ollama**: Local AI model integration

## 📱 Social Media Use Cases

- **Content Creators**: Generate captions and hashtags
- **Social Media Managers**: Analyze post sentiment
- **Influencers**: Optimize content for engagement
- **Brands**: Maintain consistent social voice
- **Community Managers**: Monitor mood and sentiment 