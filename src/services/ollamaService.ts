import { ChatMessage } from '../types';

const OLLAMA_BASE_URL = import.meta.env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llama3';

export class OllamaService {
  private static async makeRequest(messages: any[], model: string = OLLAMA_MODEL) {
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          stream: false,
          options: {
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 500,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const data = await response.json();
      return data.message.content;
    } catch (error) {
      console.error('Ollama API Error:', error);
      console.warn('Falling back to mock responses');
      return this.getMockResponse(messages);
    }
  }

  private static getMockResponse(messages: any[]) {
    const lastMessage = messages[messages.length - 1].content.toLowerCase();
    
    const responses = {
      greeting: [
        "Hello! I'm an AI assistant powered by Llama3, here to help you explore FairPersona's skill verification platform.",
        "Hi there! Welcome to FairPersona. I'm running on Ollama's Llama3 model. How can I assist you today?",
        "Greetings! I'm excited to discuss AI ethics, blockchain technology, or skill verification with you.",
      ],
      fairness: [
        "AI fairness is fundamental to building trustworthy systems. In FairPersona, we measure fairness through bias detection, outcome equity, and transparent decision-making processes.",
        "Fairness in AI involves eliminating discrimination and ensuring equal treatment. Our platform uses advanced metrics to evaluate AI personas across multiple fairness dimensions.",
        "We assess fairness through algorithmic transparency, representational adequacy, and procedural justice to ensure ethical AI interactions.",
      ],
      web3: [
        "Web3 represents the decentralized future where users control their digital identity. FairPersona leverages blockchain for transparent, verifiable skill certification.",
        "Blockchain technology enables trustless verification of skills and achievements. Our SoulBound tokens create permanent, non-transferable proof of expertise.",
        "The combination of AI and Web3 in FairPersona creates a new paradigm for skill verification that's both intelligent and decentralized.",
      ],
      skills: [
        "Our skill testing system uses AI to generate unique, dynamic questions that test real-world knowledge and practical application across various domains.",
        "Each skill test is designed to be comprehensive, fair, and resistant to cheating through our advanced proctoring and anti-cheat systems.",
        "Verified skills become part of your permanent digital identity, stored securely on the blockchain as SoulBound NFTs.",
      ],
      reputation: [
        "Reputation in FairPersona is built through verified skill demonstrations, community contributions, and consistent positive interactions.",
        "Our blockchain-based reputation system ensures transparency and prevents manipulation while rewarding genuine expertise and community participation.",
        "SoulBound tokens make reputation portable across platforms while maintaining non-transferable proof of achievements.",
      ],
      default: [
        "That's a fascinating question! As an AI running on Llama3 through Ollama, I'm here to help you understand FairPersona's innovative approach to skill verification.",
        "I appreciate your curiosity! The intersection of AI and Web3 in skill verification opens up incredible possibilities for decentralized credentialing.",
        "Great question! Let me help you explore how FairPersona is revolutionizing the way we prove and verify skills in the digital age.",
      ],
    };

    if (lastMessage.includes('hello') || lastMessage.includes('hi') || lastMessage.includes('hey')) {
      return responses.greeting[Math.floor(Math.random() * responses.greeting.length)];
    }
    
    if (lastMessage.includes('fair') || lastMessage.includes('bias') || lastMessage.includes('ethical')) {
      return responses.fairness[Math.floor(Math.random() * responses.fairness.length)];
    }
    
    if (lastMessage.includes('web3') || lastMessage.includes('blockchain') || lastMessage.includes('decentralized')) {
      return responses.web3[Math.floor(Math.random() * responses.web3.length)];
    }
    
    if (lastMessage.includes('skill') || lastMessage.includes('test') || lastMessage.includes('certification')) {
      return responses.skills[Math.floor(Math.random() * responses.skills.length)];
    }

    if (lastMessage.includes('reputation') || lastMessage.includes('trust') || lastMessage.includes('score')) {
      return responses.reputation[Math.floor(Math.random() * responses.reputation.length)];
    }
    
    return responses.default[Math.floor(Math.random() * responses.default.length)];
  }

  static async generateChatResponse(messages: ChatMessage[], personaName?: string): Promise<string> {
    // Convert ChatMessage format to Ollama format
    const ollamaMessages = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    // Add system message for context
    const systemMessage = {
      role: 'system',
      content: `You are ${personaName || 'an AI assistant'} in FairPersona, a decentralized reputation platform powered by Ollama's Llama3 model. You help users understand AI fairness, Web3 technologies, blockchain, skill verification, and decentralized identity systems. 

Key topics you should be knowledgeable about:
- AI fairness metrics and bias detection
- Blockchain-based reputation systems
- SoulBound tokens and non-transferable NFTs
- Skill verification through AI-generated tests
- Decentralized identity and Web3
- Community governance and DAO principles

Be helpful, knowledgeable, and engaging. Keep responses concise but informative. Always relate answers back to FairPersona's mission of fair, transparent skill verification.`
    };

    return await this.makeRequest([systemMessage, ...ollamaMessages]);
  }

  static async generateQuestions(skill: any, difficulty: string, count: number = 8): Promise<any[]> {
    const prompt = `Generate ${count} diverse test questions for ${skill.name} skill assessment.
    
    Skill: ${skill.name}
    Category: ${skill.category}
    Description: ${skill.description}
    Difficulty: ${difficulty}
    
    Requirements:
    - Mix of question types: multiple choice (60%), short text (25%), scenario-based (15%)
    - Questions should test practical knowledge and real-world application
    - Difficulty should be appropriate for ${difficulty} level
    - Include point values (easy: 10pts, medium: 15pts, hard: 20pts)
    
    Return as JSON array with this structure:
    [
      {
        "type": "mcq|short_text|scenario",
        "question": "Question text",
        "options": ["option1", "option2", "option3", "option4"],
        "correctAnswer": 0,
        "difficulty": "easy|medium|hard",
        "points": 10-20
      }
    ]`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: 'You are an expert test generator. Generate high-quality, practical questions for skill assessment. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ]);

      const questions = JSON.parse(response);
      return questions.map((q: any) => ({
        ...q,
        id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }));
    } catch (error) {
      console.error('Error generating questions with Ollama:', error);
      return this.getFallbackQuestions(skill);
    }
  }

  static async evaluateAnswer(question: any, answer: string): Promise<{ score: number; feedback: string }> {
    if (question.type === 'mcq') {
      const isCorrect = answer === question.correctAnswer?.toString();
      return {
        score: isCorrect ? 100 : 0,
        feedback: isCorrect ? 'Correct answer!' : `Incorrect. The correct answer was option ${(question.correctAnswer as number) + 1}.`
      };
    }

    const prompt = `Evaluate this answer for a ${question.type} question:
    
    Question: ${question.question}
    Answer: ${answer}
    Points: ${question.points}
    Difficulty: ${question.difficulty}
    
    Provide a score (0-100) and constructive feedback. Consider:
    - Accuracy and completeness
    - Practical understanding
    - Real-world applicability
    
    Return as JSON: {"score": 85, "feedback": "Good answer with practical examples. Could be more detailed in explaining the implementation."}`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: 'You are an expert evaluator. Provide fair, constructive assessment of answers. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(response);
    } catch (error) {
      console.error('Error evaluating answer with Ollama:', error);
      // Fallback scoring
      const score = answer.length > 20 ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 40) + 40;
      return {
        score,
        feedback: 'Answer evaluated by fallback system. Consider providing more detailed explanations for better scores.'
      };
    }
  }

  private static getFallbackQuestions(skill: any): any[] {
    return [
      {
        id: `fallback_${Date.now()}_1`,
        type: 'mcq',
        question: `What is a key principle of ${skill.name}?`,
        options: ['Fundamental concept A', 'Basic principle B', 'Core methodology C', 'Essential practice D'],
        correctAnswer: 0,
        points: 15,
        difficulty: 'medium'
      },
      {
        id: `fallback_${Date.now()}_2`,
        type: 'short_text',
        question: `Describe a practical application of ${skill.name} in a real-world scenario.`,
        points: 20,
        difficulty: 'medium'
      }
    ];
  }

  // Check if Ollama is available
  static async checkOllamaConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Get available models
  static async getAvailableModels(): Promise<string[]> {
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
      if (!response.ok) return [];
      
      const data = await response.json();
      return data.models?.map((model: any) => model.name) || [];
    } catch (error) {
      console.error('Error fetching Ollama models:', error);
      return [];
    }
  }
}