interface AITaskSuggestion {
  text: string;
  dueDate: Date | null;
  priority: 'high' | 'medium' | 'low';
}

export const suggestTaskImprovements = async (task: string): Promise<string> => {
  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt: `Suggest a more specific and actionable version of this task: "${task}"`,
        stream: false
      })
    });

    if (!response.ok) throw new Error('Failed to get AI suggestions');
    const result = await response.json();
    return result.response.trim();
  } catch (error) {
    console.error('Error getting AI suggestions:', error);
    return task; // Return original task if AI fails
  }
};

export const categorizeTask = async (task: string): Promise<string> => {
  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt: `Categorize this task into one word (work, personal, shopping, health, other): "${task}"`,
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 20
        }
      })
    });

    if (!response.ok) throw new Error('Failed to categorize task');
    const result = await response.json();
    return result.response.trim().toLowerCase();
  } catch (error) {
    console.error('Error categorizing task:', error);
    return 'other';
  }
};
