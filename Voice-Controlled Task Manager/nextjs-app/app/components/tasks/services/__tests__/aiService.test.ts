import { AITaskService } from '../aiService';

describe('AITaskService', () => {
  let aiService: AITaskService;

  beforeAll(() => {
    // Initialize the AI service
    aiService = AITaskService.getInstance();
  });

  describe('processTaskInput', () => {
    it('should process a simple task input', async () => {
      const result = await aiService.processTaskInput('Buy groceries tomorrow at 5pm');
      
      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('dueDate');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('category');
    });

    it('should handle tasks with high priority markers', async () => {
      const result = await aiService.processTaskInput('URGENT: Fix production bug');
      expect(result.priority).toBe('high');
    });
  });

  describe('generateSubTasks', () => {
    it('should generate sub-tasks for a complex task', async () => {
      const subTasks = await aiService.generateSubTasks('Plan a birthday party');
      expect(Array.isArray(subTasks)).toBe(true);
      expect(subTasks.length).toBeGreaterThan(0);
    });

    it('should return empty array for empty input', async () => {
      const subTasks = await aiService.generateSubTasks('');
      expect(subTasks).toEqual([]);
    });
  });

  describe('estimateTaskDuration', () => {
    it('should return a positive number for valid task', async () => {
      const duration = await aiService.estimateTaskDuration('Write a blog post');
      expect(duration).toBeGreaterThan(0);
    });

    it('should return default 30 minutes for invalid input', async () => {
      const duration = await aiService.estimateTaskDuration('');
      expect(duration).toBe(30);
    });
  });

  describe('validation', () => {
    it('should validate dates correctly', () => {
      const validDate = '2023-12-31';
      expect(aiService['validateDate'](validDate)).toBe(validDate);
      expect(aiService['validateDate']('invalid')).toBeNull();
    });

    it('should validate times correctly', () => {
      const validTime = '14:30';
      expect(aiService['validateTime'](validTime)).toBe(validTime);
      expect(aiService['validateTime']('25:00')).toBeNull();
    });
  });
});
