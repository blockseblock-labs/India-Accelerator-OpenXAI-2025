# Symptom Checker Chatbot

An AI-powered medical symptom checker and health assistant built with Next.js and TypeScript.

## Features

- **AI-Powered Symptom Analysis**: Advanced AI to help users understand their symptoms
- **Real-time Chat Interface**: Interactive chatbot for symptom discussions
- **Symptom Tracking**: Track and categorize symptoms by severity and duration
- **Medical Guidance**: Provides general health guidance and recommendations
- **Professional Disclaimer**: Always recommends consulting healthcare professionals
- **General Conversation Handling**: Responds to greetings and general chat using a conversational AI model

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom medical-themed design
- **Backend**: Next.js API routes
- **AI Integration**: Ollama for local AI processing with multiple models
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Ollama (for AI processing)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd "Sympton  checker chatbot"
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Configuration

1. Ensure Ollama is running on your local machine
2. The application connects to Ollama at `http://localhost:11434`
3. The API uses the "llama3" model for symptom checking and "vicuna" model for general conversation and greetings

### Usage

- Describe your symptoms in detail for medical guidance
- You can also greet or chat casually; the chatbot will respond appropriately
- Always consult healthcare professionals for serious concerns

## API Endpoints

- `POST /api/symptom-checker` - Main symptom checking and chat endpoint
- `GET /api/symptom-checker` - Health check endpoint

## Important Notice

⚠️ **This tool is for informational purposes only and does not replace professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare provider for any medical concerns.**

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
