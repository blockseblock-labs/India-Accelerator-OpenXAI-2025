import { AITaskSuggestion, TaskCategory, TaskPriority } from '../types';

const CATEGORIES: TaskCategory[] = ['work', 'personal', 'shopping', 'health', 'learning', 'other'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export class AITaskService {
  private static instance: AITaskService;
  private baseUrl = 'http://localhost:11434/api';
  private model = 'llama3:latest';

  private constructor() {}

  public static getInstance(): AITaskService {
    if (!AITaskService.instance) {
      AITaskService.instance = new AITaskService();
    }
    return AITaskService.instance;
  }

  private async callAI(systemPrompt: string, userPrompt: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          system: systemPrompt,
          prompt: userPrompt,
          format: 'json',
          stream: false,
          options: {
            temperature: 0.3,
            num_predict: 500
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`AI service error: ${response.status} - ${errorText}`);
      }

      return response.json();
    } catch (error) {
      console.error('AI service call failed:', error);
      throw error;
    }
  }

  private getSystemPrompt(): string {
    return `You are a helpful task management assistant. Analyze the task and provide structured suggestions.
    
    For each task, provide a JSON object with these fields:
    - text: Improved task description (string, required)
    - dueDate: Suggested due date in YYYY-MM-DD format or null (string | null)
    - dueTime: Suggested time in HH:MM format or null (string | null)
    - category: One of: ${CATEGORIES.join(', ')}
    - priority: One of: ${PRIORITIES.join(', ')}
    - reminder: ISO date string for reminder or null
    - estimatedDuration: Estimated duration in minutes (number | null)
    - confidence: Confidence score 0-1 (number)
    
    Rules:
    - Today's date is ${new Date().toISOString().split('T')[0]}
    - Be concise but specific in task descriptions
    - Only include relevant fields (null for optional fields if not applicable)
    - Use proper date/time parsing
    `;
  }

  public async processTaskInput(input: string): Promise<AITaskSuggestion> {
    try {
      const response = await this.callAI(
        this.getSystemPrompt(),
        `Task: ${input}\n\nPlease analyze and enhance this task.`
      );

      // Parse and validate the response
      const result = this.parseAIResponse(response.response || '{}');
      
      // Apply defaults and validate values
      const reminderDate = result.reminder ? new Date(result.reminder) : null;
      return {
        text: result.text || input,
        dueDate: this.validateDate(result.dueDate),
        dueTime: this.validateTime(result.dueTime),
        category: this.validateCategory(result.category),
        priority: this.validatePriority(result.priority),
        reminder: reminderDate ? reminderDate.toISOString() : null,
        estimatedDuration: this.validateDuration(result.estimatedDuration),
        confidence: Math.min(Math.max(result.confidence || 0.7, 0), 1)
      };
    } catch (error) {
      console.error('Error processing task with AI:', error);
      // Return a basic suggestion if AI processing fails
      return {
        text: input,
        confidence: 0
      };
    }
  }

  private parseAIResponse(response: string): any {
    try {
      // Clean the response string
      const cleanResponse = response
        .replace(/^```json\n?|\n?```$/g, '') // Remove markdown code blocks
        .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas
        .trim();
      
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('Failed to parse AI response:', response);
      throw new Error('Invalid response format from AI');
    }
  }

  private validateDate(dateStr: string | null | undefined): string | null {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? null : date.toISOString().split('T')[0];
    } catch {
      return null;
    }
  }

  private validateTime(timeStr: string | null | undefined): string | null {
    if (!timeStr) return null;
    // Simple HH:MM format validation
    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(timeStr) ? timeStr : null;
  }

  private validateCategory(category: string | undefined): TaskCategory | undefined {
    if (!category) return undefined;
    const normalized = category.toLowerCase() as TaskCategory;
    return CATEGORIES.includes(normalized) ? normalized : 'other';
  }

  private validatePriority(priority: string | undefined): TaskPriority | undefined {
    if (!priority) return undefined;
    const normalized = priority.toLowerCase() as TaskPriority;
    return PRIORITIES.includes(normalized) ? normalized : 'medium';
  }

  private validateDuration(duration: any): number | undefined {
    const num = Number(duration);
    return isNaN(num) || num <= 0 ? undefined : Math.round(num);
  }

  public async generateSubTasks(task: string): Promise<string[]> {
    try {
      const response = await this.callAI(
        'Generate 2-3 clear sub-tasks as a JSON array of strings.',
        `Main task: ${task}\n\nPlease provide sub-tasks as a JSON array.`
      );
      
      const result = this.parseAIResponse(response.response || '[]');
      return Array.isArray(result) ? result.map(String) : [];
    } catch (error) {
      console.error('Error generating sub-tasks:', error);
      return [];
    }
  }

  public async estimateTaskDuration(task: string): Promise<number> {
    try {
      const response = await this.callAI(
        'Estimate the time needed for this task in minutes (15, 30, 60, 120, 240, 480, or 0 if unknown). Return only the number.',
        `Task: ${task}\n\nEstimated duration in minutes (number only):`
      );
      
      const duration = parseInt(response.response?.trim() || '', 10);
      return isNaN(duration) ? 30 : Math.max(1, duration);
    } catch (error) {
      console.error('Error estimating task duration:', error);
      return 30; // Default to 30 minutes on error
    }
  }
}
