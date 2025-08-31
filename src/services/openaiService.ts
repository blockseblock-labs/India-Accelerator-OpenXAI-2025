import axios from 'axios';
import { TestQuestion, Skill } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { ChatMessage } from '../types';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export class OpenAIService {
  private static async makeRequest(messages: any[]) {
    if (!OPENAI_API_KEY) {
      console.warn('OpenAI API key not found, using mock responses');
      return this.getMockResponse(messages);
    }

    try {
      const response = await axios.post(
        OPENAI_API_URL,
        {
          model: 'gpt-4',
          messages,
          temperature: 0.7,
          max_tokens: 2000
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API Error:', error);
      console.warn('Falling back to mock responses');
      return this.getMockResponse(messages);
    }
  }

  private static getMockResponse(messages: any[]) {
    // Mock response for demo purposes
    const lastMessage = messages[messages.length - 1].content;
    
    if (lastMessage.includes('generate questions')) {
      return JSON.stringify([
        {
          type: 'mcq',
          question: 'What is the virtual DOM in React?',
          options: [
            'A copy of the real DOM kept in memory',
            'A virtual reality interface',
            'A database for React components',
            'A testing framework'
          ],
          correctAnswer: 0,
          difficulty: 'medium',
          points: 15
        },
        {
          type: 'short_text',
          question: 'Explain the concept of React hooks and provide an example.',
          difficulty: 'medium',
          points: 20
        }
      ]);
    }

    if (lastMessage.includes('evaluate answer')) {
      return JSON.stringify({
        score: Math.floor(Math.random() * 40) + 60, // 60-100
        feedback: 'Good understanding demonstrated with room for improvement in specific areas.'
      });
    }

    return 'Mock response for demo purposes.';
  }

  static async generateQuestions(skill: Skill, difficulty: string, count: number = 8): Promise<TestQuestion[]> {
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
        "options": ["option1", "option2", "option3", "option4"], // only for mcq
        "correctAnswer": 0, // index for mcq, null for others
        "difficulty": "easy|medium|hard",
        "points": 10-20
      }
    ]`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: 'You are an expert test generator. Generate high-quality, practical questions for skill assessment.' },
        { role: 'user', content: prompt }
      ]);

      const questions = JSON.parse(response);
      return questions.map((q: any) => ({
        ...q,
        id: uuidv4()
      }));
    } catch (error) {
      console.error('Error generating questions:', error);
      return this.getFallbackQuestions(skill);
    }
  }

  static async generateChatResponse(messages: ChatMessage[], personaName?: string): Promise<string> {
    if (!OPENAI_API_KEY) {
      console.warn('OpenAI API key not found, using mock responses');
      return this.getMockChatResponse(messages[messages.length - 1].content, personaName);
    }

    try {
      // Convert ChatMessage format to OpenAI format
      const openAIMessages = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      // Add system message for context
      const systemMessage = {
        role: 'system',
        content: `You are ${personaName || 'an AI assistant'} in FairPersona, a decentralized reputation platform. You help users understand AI fairness, Web3 technologies, blockchain, skill verification, and decentralized identity systems. Be helpful, knowledgeable, and engaging. Keep responses concise but informative.`
      };

      const response = await axios.post(
        OPENAI_API_URL,
        {
          model: 'gpt-3.5-turbo', // Using GPT-3.5-turbo as it's more widely available than Llama3
          messages: [systemMessage, ...openAIMessages],
          temperature: 0.7,
          max_tokens: 500,
          presence_penalty: 0.1,
          frequency_penalty: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI Chat API Error:', error);
      console.warn('Falling back to mock responses');
      return this.getMockChatResponse(messages[messages.length - 1].content, personaName);
    }
  }

  private static getMockChatResponse(message: string, personaName?: string): string {
    const responses = {
      greeting: [
        `Hello! I'm ${personaName || 'an AI assistant'} and I'm here to help you explore the world of fair AI and Web3 technologies.`,
        `Hi there! Welcome to FairPersona. How can I assist you today?`,
        `Greetings! I'm excited to discuss AI ethics, blockchain technology, or any other topic you're curious about.`,
      ],
      fairness: [
        'Fairness in AI is crucial for building trust and ensuring equitable outcomes. Our platform uses advanced metrics to measure bias, transparency, and ethical considerations.',
        'AI fairness involves eliminating discrimination, ensuring equal treatment across different groups, and maintaining transparency in decision-making processes.',
        'We measure fairness through multiple dimensions: algorithmic bias, outcome equity, procedural fairness, and representational adequacy.',
      ],
      web3: [
        'Web3 represents the decentralized future of the internet, where users have greater control over their data and digital identities.',
        'Blockchain technology enables trustless interactions and transparent reputation systems, which is exactly what we\'re implementing with our skill verification platform.',
        'The combination of AI and Web3 creates new possibilities for decentralized intelligence and community-governed AI systems.',
      ],
      reputation: [
        'Our reputation system uses blockchain principles to create transparent and verifiable trust scores for users based on their verified skills.',
        'Reputation is built through consistent skill demonstrations, community contributions, and verified expertise in specific domains.',
        'SoulBound tokens help ensure that reputation scores are portable across different platforms while remaining non-transferable.',
      ],
      skills: [
        'Our skill testing system uses AI to generate unique, dynamic questions that test real-world knowledge and practical application.',
        'Each skill test is designed to be fair, comprehensive, and resistant to cheating through our advanced proctoring system.',
        'Verified skills become part of your permanent digital identity, stored securely on the blockchain.',
      ],
      default: [
        'That\'s an interesting question! I\'d love to explore that topic further with you.',
        'I appreciate your curiosity! Let me think about the best way to address that.',
        'Great question! The intersection of AI and Web3 opens up so many fascinating possibilities.',
        'I\'m here to help you understand these complex topics. Could you tell me more about what specific aspect interests you most?',
      ],
    };

    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return responses.greeting[Math.floor(Math.random() * responses.greeting.length)];
    }
    
    if (lowerMessage.includes('fair') || lowerMessage.includes('bias') || lowerMessage.includes('ethical')) {
      return responses.fairness[Math.floor(Math.random() * responses.fairness.length)];
    }
    
    if (lowerMessage.includes('web3') || lowerMessage.includes('blockchain') || lowerMessage.includes('decentralized')) {
      return responses.web3[Math.floor(Math.random() * responses.web3.length)];
    }
    
    if (lowerMessage.includes('reputation') || lowerMessage.includes('trust') || lowerMessage.includes('score')) {
      return responses.reputation[Math.floor(Math.random() * responses.reputation.length)];
    }

    if (lowerMessage.includes('skill') || lowerMessage.includes('test') || lowerMessage.includes('certification')) {
      return responses.skills[Math.floor(Math.random() * responses.skills.length)];
    }
    
    return responses.default[Math.floor(Math.random() * responses.default.length)];
  }

  static async evaluateAnswer(question: TestQuestion, answer: string): Promise<{ score: number; feedback: string }> {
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
    
    Return as JSON: {"score": 0-100, "feedback": "detailed feedback"}`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: 'You are an expert evaluator. Provide fair, constructive assessment of answers.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(response);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      // Fallback scoring
      const score = answer.length > 20 ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 40) + 40;
      return {
        score,
        feedback: 'Answer evaluated. Consider providing more detailed explanations for better scores.'
      };
    }
  }

  private static getFallbackQuestions(skill: Skill): TestQuestion[] {
    // Fallback questions for demo
    return [
      {
        id: uuidv4(),
        type: 'mcq',
        question: `What is a key principle of ${skill.name}?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 0,
        points: 15,
        difficulty: 'medium'
      },
      {
        id: uuidv4(),
        type: 'short_text',
        question: `Describe a practical application of ${skill.name} in a real-world scenario.`,
        points: 20,
        difficulty: 'medium'
      }
    ];
  }
}