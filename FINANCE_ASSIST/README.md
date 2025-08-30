# Finance Assist - Personal Finance Assistant

A chatbot that tracks your spending and gives budget advice. Helps you save money by showing where your expenses go. Makes managing finances simple with AI-powered insights.

## Features

- **Expense Tracking**: Get help tracking and categorizing your spending
- **Budget Advice**: Receive personalized budget recommendations
- **Financial Guidance**: Get answers to your financial questions
- **Money Saving Tips**: Learn strategies to save more effectively
- **Goal Setting**: Help with setting and achieving financial goals

## Technology Stack

- **Frontend**: Next.js 15 with TypeScript
- **AI Backend**: Ollama with Llama3 model
- **Deployment**: OpenxAI compatible NixOS infrastructure

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Ollama installed and running
- Llama3 model downloaded in Ollama

### Installation

1. Install dependencies:
```bash
cd nextjs-app
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Production Deployment

The app is configured for deployment on OpenxAI infrastructure:

```bash
# Build the application
npm run build

# Start production server
npm run start
```

## Usage

1. Open the application in your browser
2. Ask questions about:
   - Budgeting and expense tracking
   - Financial planning and goal setting
   - Money saving strategies
   - General investment advice
   - Debt management
   - Understanding financial concepts

## Commands

### Development Commands (in nextjs-app folder)
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linting
```

### System Commands (in root folder)
```bash
nix run          # Run the application with Nix
```

## Model Configuration

The application uses the Llama3 model by default. To change the model, update the `ollama-model.txt` file with your preferred model identifier from [Ollama's model library](https://ollama.com/library).

## Contributing

This is a template project for OpenxAI hackathon submissions. Feel free to extend it with additional financial features and improvements.

## License

MIT License - see LICENSE file for details.
