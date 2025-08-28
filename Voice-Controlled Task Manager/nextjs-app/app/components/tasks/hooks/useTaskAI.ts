import { useCallback, useState } from 'react';

export const useTaskAI = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processTaskWithAI = useCallback(async (taskDescription: string) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3',
          prompt: `Extract task details from the following text in JSON format with 'text', 'dueDate' (YYYY-MM-DD or null), and 'priority' (high/medium/low): "${taskDescription}"`,
          stream: false,
          format: 'json',
          options: {
            temperature: 0.1,
            num_predict: 200
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to process task with AI');
      }

      const result = await response.json();
      const parsedResponse = JSON.parse(result.response);
      
      return {
        text: parsedResponse.text || taskDescription,
        dueDate: parsedResponse.dueDate ? new Date(parsedResponse.dueDate) : null,
        priority: parsedResponse.priority || 'medium'
      };
    } catch (err) {
      console.error('AI processing error:', err);
      setError('Failed to process task with AI. Using default values.');
      return {
        text: taskDescription,
        dueDate: null,
        priority: 'medium'
      };
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    processTaskWithAI,
    isProcessing,
    error
  };
};
