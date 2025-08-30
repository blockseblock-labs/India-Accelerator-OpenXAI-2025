import { validateChatRequest, validateSymptom, ValidationError } from './validation';

describe('Validation', () => {
  describe('validateChatRequest', () => {
    it('should validate a valid chat request', () => {
      const request = {
        message: 'Hello, I have a headache',
        symptoms: [],
        messages: []
      };

      const result = validateChatRequest(request);
      expect(result.message).toBe('Hello, I have a headache');
      expect(result.symptoms).toEqual([]);
      expect(result.messages).toEqual([]);
    });

    it('should throw error for missing message', () => {
      const request = {
        symptoms: [],
        messages: []
      };

      expect(() => validateChatRequest(request as any)).toThrow('Message is required and must be a string');
    });

    it('should throw error for message that is too long', () => {
      const longMessage = 'a'.repeat(1001);
      const request = {
        message: longMessage,
        symptoms: [],
        messages: []
      };

      expect(() => validateChatRequest(request)).toThrow('Message too long. Maximum length is 1000 characters');
    });

    it('should sanitize input by trimming', () => {
      const request = {
        message: '   hello   ',
        symptoms: [],
        messages: []
      };

      const result = validateChatRequest(request);
      expect(result.message).toBe('hello');
    });
  });

  describe('validateSymptom', () => {
    it('should validate a valid symptom', () => {
      const symptom = {
        id: '1',
        name: 'Headache',
        severity: 'mild' as const,
        duration: '2 hours'
      };

      const result = validateSymptom(symptom);
      expect(result).toEqual(symptom);
    });

    it('should throw error for missing required fields', () => {
      const symptom = {
        id: '1',
        name: 'Headache'
        // missing severity and duration
      };

      expect(() => validateSymptom(symptom as any)).toThrow('Symptom severity must be one of: mild, moderate, severe');
    });

    it('should throw error for invalid severity', () => {
      const symptom = {
        id: '1',
        name: 'Headache',
        severity: 'very bad' as any, // invalid severity
        duration: '2 hours'
      };

      expect(() => validateSymptom(symptom)).toThrow('Symptom severity must be one of: mild, moderate, severe');
    });
  });
});
