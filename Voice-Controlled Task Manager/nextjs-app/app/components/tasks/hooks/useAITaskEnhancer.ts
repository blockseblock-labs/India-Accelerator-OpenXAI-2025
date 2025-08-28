import { useState } from 'react';
import { AITaskService } from '../services/aiService';

export const useAITaskEnhancer = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const aiService = AITaskService.getInstance();

  const enhanceTask = async (input: string) => {
    if (!input.trim()) return null;
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // First try to process with local AI
      return await aiService.processTaskInput(input);
    } catch (err) {
      console.error('AI enhancement failed:', err);
      setError('Failed to enhance task with AI');
      return { text: input };
    } finally {
      setIsProcessing(false);
    }
  };

  const generateSubTasks = async (task: string) => {
    if (!task.trim()) return [];
    
    setIsProcessing(true);
    setError(null);
    
    try {
      return await aiService.generateSubTasks(task);
    } catch (err) {
      console.error('Failed to generate sub-tasks:', err);
      setError('Failed to generate sub-tasks');
      return [];
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    enhanceTask,
    generateSubTasks,
    isProcessing,
    error,
    clearError: () => setError(null)
  };
};
