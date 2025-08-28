import { useEffect } from 'react';
import reminderService from '../services/reminderService';
import { Task } from '../types';

export function useReminders(tasks: Task[] = []) {
  // Schedule reminders when tasks change
  useEffect(() => {
    tasks.forEach(task => {
      if (task.dueDate && !task.completed) {
        // Schedule reminders 15 minutes before the due time
        reminderService.scheduleReminder(task, 15);
      }
    });

    // Clean up all reminders on unmount
    return () => {
      tasks.forEach(task => reminderService.clearReminder(task.id));
    };
  }, [tasks]);

  // Set up visibility change handler
  useEffect(() => {
    const handleVisibilityChange = () => {
      reminderService.handleVisibilityChange();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return {
    scheduleReminder: reminderService.scheduleReminder.bind(reminderService),
    clearReminder: reminderService.clearReminder.bind(reminderService),
    clearAllReminders: reminderService.clearAllReminders.bind(reminderService),
  };
}
