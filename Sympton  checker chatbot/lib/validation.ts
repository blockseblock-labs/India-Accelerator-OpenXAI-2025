export interface ChatRequest {
  message: string;
  symptoms?: any[];
  messages?: any[];
  currentStep?: string;
}

export interface Symptom {
  id: string;
  name: string;
  severity: 'mild' | 'moderate' | 'severe';
  duration: string;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateChatRequest(data: any): ChatRequest {
  // Validate message
  if (!data.message || typeof data.message !== 'string') {
    throw new ValidationError('Message is required and must be a string');
  }

  if (data.message.length > parseInt(process.env.MAX_MESSAGE_LENGTH || '1000')) {
    throw new ValidationError(`Message too long. Maximum length is ${process.env.MAX_MESSAGE_LENGTH || 1000} characters`);
  }

  // Validate symptoms if provided
  if (data.symptoms && !Array.isArray(data.symptoms)) {
    throw new ValidationError('Symptoms must be an array if provided');
  }

  // Validate messages if provided
  if (data.messages && !Array.isArray(data.messages)) {
    throw new ValidationError('Messages must be an array if provided');
  }

  // Sanitize input
  const sanitizedMessage = data.message.trim().slice(0, parseInt(process.env.MAX_MESSAGE_LENGTH || '1000'));

  return {
    message: sanitizedMessage,
    symptoms: data.symptoms || [],
    messages: data.messages || [],
    currentStep: data.currentStep || 'initial'
  };
}

export function validateSymptom(symptom: any): Symptom {
  if (!symptom.id || typeof symptom.id !== 'string') {
    throw new ValidationError('Symptom ID is required and must be a string');
  }

  if (!symptom.name || typeof symptom.name !== 'string') {
    throw new ValidationError('Symptom name is required and must be a string');
  }

  if (!symptom.severity || !['mild', 'moderate', 'severe'].includes(symptom.severity)) {
    throw new ValidationError('Symptom severity must be one of: mild, moderate, severe');
  }

  if (!symptom.duration || typeof symptom.duration !== 'string') {
    throw new ValidationError('Symptom duration is required and must be a string');
  }

  return {
    id: symptom.id.trim(),
    name: symptom.name.trim(),
    severity: symptom.severity,
    duration: symptom.duration.trim()
  };
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML tags
    .slice(0, parseInt(process.env.MAX_MESSAGE_LENGTH || '1000'));
}
