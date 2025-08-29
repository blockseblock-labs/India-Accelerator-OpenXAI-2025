Here’s your project README and onboarding template **customized for your AI Meeting Summarizer project**, following the style and clarity of your LearnAI template:

***

# 📝 AI Meeting Summarizer Template

A Next.js template for building professional, AI-powered meeting minutes applications! This project converts raw meeting transcripts into structured, actionable and beautifully formatted summaries, making follow-up and review effortless.

## Features

### ✂️ Transcript-to-Summary
- **Paste & Summarize**: Paste your meeting transcript and generate well-organized minutes in seconds
- **Professional Formatting**: Get structured output with sections like Discussion, Decisions, and Action Items
- **AI-Powered Clarity**: Summaries are concise, clear, and actionable

### 📄 PDF and Export
- **Export to PDF**: Download clean, professionally formatted meeting minutes
- **Custom Styles**: PDF uses modern, readable fonts and layout
- **Shareable Documents**: Perfect for email, archive or team record-keeping

### 💻 Modern Dashboard UI
- **Responsive Design**: Optimized for desktop/laptop usage
- **Stylish Two-Panel Layout**: Transcript input and output summary side by side
- **Dark/Futuristic Theme**: High-impact design inspired by top AI products

## 🚀 Getting Started

### Installation

1. Navigate to the project directory:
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

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
nextjs-app/
├── app/
│   ├── api/
│   │   └── meeting-minutes/
│   │       └── route.ts           # Meeting summary generation endpoint
│   ├── globals.css                # Global styles (AI-inspired theme)
│   ├── layout.tsx                 # Root layout component
│   └── page.tsx                   # Main dashboard interface
├── package.json                   # Dependencies and scripts
└── tsconfig.json                  # TypeScript configuration
```

## 🎯 How to Use

### Generate Meeting Minutes
1. Paste your meeting transcript on the left panel
2. Click "Generate Summary" to run AI on your input
3. View the professional summary on the right panel, divided into key sections

### Export as PDF
1. Click the "Download PDF" button in the summary panel
2. Receive a clean, structured PDF file – ready to share or print

### Clear Inputs
1. Use the "Clear All" button to reset and start with a new transcript

## 🤖 AI Model

This template uses **Ollama** with the `llama3.2:1b` model for all AI operations.
Make sure you have Ollama installed and the model downloaded:

```bash
ollama pull llama3.2:1b
```

## 🎨 Customization

- **Update UI/UX** in `app/page.tsx` for your own brand and layout preferences
- **Refine prompts** in `app/api/meeting-minutes/route.ts` for desired output style
- **Change theme/colors** in `app/globals.css`
- **Add features**: Multiple transcripts, meeting type selection, user authentication, etc.

## 🛠 Dependencies

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling (or replace with your preferred CSS framework)
- **Ollama**: Local AI model integration
- **jsPDF**: PDF export

## 📖 Use Cases

- **Team Leaders**: Record and share decisions and action items without manual editing
- **Startup Founders**: Document brainstorming and project tracking
- **Remote Workers**: Summarize virtual meetings and sync updates
- **Educators**: Turn class discussions into actionable minutes



