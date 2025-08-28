import { Task } from '../types';

export const formatTime = (time24: string): string => {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  return `${hours.padStart(2, '0')}:${minutes || '00'}`;
};

export const formatDate = (date: Date): string => {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

export const formatDateTime = (date: Date, time?: string | null): string => {
  if (!date) return '';
  const dateStr = formatDate(date);
  if (!time) return dateStr;
  return `${dateStr} at ${formatTime(time)}`;
};

export const parseTimeFromText = (text: string): { time: string | null; cleanedText: string } => {
  // First try to parse time with AM/PM
  const amPmRegex = /(\d{1,2})(?::(\d{2}))?\s*([ap]m)/i;
  let match = text.match(amPmRegex);
  
  if (match) {
    let [_, hours, minutes = '00', period] = match;
    // Convert to 24-hour format
    let hour = parseInt(hours, 10);
    if (period.toLowerCase() === 'pm' && hour < 12) hour += 12;
    if (period.toLowerCase() === 'am' && hour === 12) hour = 0;
    
    const timeStr = `${hour.toString().padStart(2, '0')}:${minutes.padStart(2, '0')}`;
    return {
      time: timeStr,
      cleanedText: text.replace(match[0], '').trim()
    };
  }
  
  // Try to parse 24-hour format (e.g., 14:30)
  const twentyFourHourRegex = /(\d{1,2}):(\d{2})/;
  match = text.match(twentyFourHourRegex);
  if (match) {
    let [_, hours, minutes] = match;
    const hour = parseInt(hours, 10);
    if (hour >= 0 && hour <= 23) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${minutes}`;
      return {
        time: timeStr,
        cleanedText: text.replace(match[0], '').trim()
      };
    }
  }
  
  // Try to parse simple hour format (e.g., "at 12" or "12 hours")
  const hourOnlyRegex = /(?:at\s+|^)(\d{1,2})(?:\s*h(?:ou)?rs?)?\b/i;
  match = text.match(hourOnlyRegex);
  if (match) {
    let hour = parseInt(match[1], 10);
    // Default to PM if time is between 1-11, otherwise use AM
    const period = (hour < 12) ? 'pm' : 'am';
    if (hour > 12) hour -= 12;
    if (hour === 0) hour = 12;
    
    const timeStr = `${hour.toString().padStart(2, '0')}:00${period}`;
    return {
      time: timeStr,
      cleanedText: text.replace(match[0], '').replace(/^\s*at\s+/i, '').trim()
    };
  }
  
  return { time: null, cleanedText: text };
};

export const formatAMPM = (time24: string): string => {
  if (!time24) return '';
  
  let [hours, minutes] = time24.split(':');
  let period = 'AM';
  let hour = parseInt(hours, 10);
  
  if (hour >= 12) {
    period = 'PM';
    if (hour > 12) hour -= 12;
  }
  
  if (hour === 0) hour = 12; // Handle midnight
  
  return `${hour}:${minutes} ${period}`;
};

export const loadTasks = (): Task[] => {
  if (typeof window === 'undefined') return [];
  const savedTasks = localStorage.getItem('tasks');
  if (!savedTasks) return [];
  try {
    return JSON.parse(savedTasks).map((task: any) => ({
      ...task,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      completed: task.completed || false
    }));
  } catch (error) {
    console.error('Error parsing saved tasks:', error);
    return [];
  }
};

export const saveTasks = (tasks: Task[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }
};
