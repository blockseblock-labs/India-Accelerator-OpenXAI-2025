## AI Email Summary App

An AI-powered email summarization tool built with Next.js and OpenAI API that helps you quickly extract key points and action items from email content.

## Features

- **AI-Powered Summarization**: Uses OpenAI's GPT models to generate intelligent email summaries
- **Clean Interface**: Simple, user-friendly interface for pasting email content and viewing summaries
- **Key Points Extraction**: Automatically identifies important information, action items, and decisions
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## Setup Instructions

1. **Clone and Install Dependencies**:
   ```bash
   cd BASIC-CHAT-APP/nextjs-app
   npm install
   ```

2. **Configure OpenAI API**:
   - Copy `.env.example` to `.env.local`
   - Add your OpenAI API key:
     ```
     OPENAI_API_KEY=your_openai_api_key_here
     ```
   - Get your API key from: https://platform.openai.com/api-keys

3. **Run the Application**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Paste your email content into the large text area
2. Click "Summarize Email" to generate an AI summary
3. Review the key points, action items, and important details
4. Use "Clear" to reset and process another email

## How It Works

The application uses OpenAI's GPT-3.5-turbo model to analyze email content and provide:
- **Key Points**: Main topics and important information
- **Action Items**: Tasks or follow-ups required
- **Context**: Important background information
- **Structured Format**: Well-organized summary with bullet points

## Commands (in root folder)

```
sudo launchctl unload /Library/LaunchDaemons/org.nixos.nix-daemon.plist
sudo rm -rf /nix/var/nix/daemon-socket/socket
sudo launchctl load /Library/LaunchDaemons/org.nixos.nix-daemon.plist


nix run
```

## Commands (in nextjs-app)

```
npm i
npm run dev
npm run build
npm run start
```
