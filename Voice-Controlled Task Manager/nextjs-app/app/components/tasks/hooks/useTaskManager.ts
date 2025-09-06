import { useState, useEffect, useCallback } from 'react';
import { Reminder, Task } from '../types';
import { loadTasks, saveTasks } from '../utils/dateUtils';
import { ReminderService } from '../services/reminderService';

export const useTaskManager = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editingTask, setEditingTask] = useState<{
    id: string;
    text: string;
    dueDate: Date | null;
    dueTime: string;
  } | null>(null);

  // Load tasks on initial render
  useEffect(() => {
    setTasks(loadTasks());
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    if (tasks.length > 0) {
      saveTasks(tasks);
    }
  }, [tasks]);

  const addTask = useCallback((text: string, dueDate: Date | null = null, dueTime: string = '', reminder?: { enabled: boolean; minutesBefore: number }) => {
    if (!text.trim()) return;
    
    const newTask: Task = { 
      id: Date.now().toString(), 
      text, 
      completed: false,
      dueDate,
      dueTime
    };
    
    // Schedule reminder if enabled
    if (reminder?.enabled && dueDate) {
      const reminderService = ReminderService.getInstance();
      const scheduledAt = new Date(dueDate);
      scheduledAt.setMinutes(scheduledAt.getMinutes() - (reminder.minutesBefore || 0));
      
      // Set the reminder
      newTask.reminder = {
        enabled: true,
        minutesBefore: reminder.minutesBefore,
        scheduledAt
      };
      
      // Schedule the reminder
      reminderService.scheduleReminder(newTask, reminder.minutesBefore);
    }
    
    setTasks(prev => [...prev, newTask]);
    setInputText('');
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task> & { reminder?: { enabled: boolean; minutesBefore: number } }) => {
    setTasks(prev => {
      return prev.map(task => {
        if (task.id === id) {
          const updatedTask = { ...task, ...updates };
          
          // Handle reminder updates
          if (updates.reminder) {
            const reminderService = ReminderService.getInstance();
            
            // Clear existing reminder if it exists
            if (task.reminder?.scheduledAt) {
              reminderService.clearReminder(task.id);
            }
            
            // Schedule new reminder if enabled and we have a due date
            if (updates.reminder.enabled && updatedTask.dueDate) {
              const scheduledAt = new Date(updatedTask.dueDate);
              scheduledAt.setMinutes(scheduledAt.getMinutes() - (updates.reminder.minutesBefore || 0));
              
              updatedTask.reminder = {
                enabled: true,
                minutesBefore: updates.reminder.minutesBefore,
                scheduledAt
              };
              
              reminderService.scheduleReminder(updatedTask, updates.reminder.minutesBefore);
            } else {
              updatedTask.reminder = undefined;
            }
          }
          
          return updatedTask;
        }
        return task;
      });
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    // Clear any existing reminders before deleting
    const reminderService = ReminderService.getInstance();
    reminderService.clearReminder(id);
    
    setTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  return {
    tasks,
    setTasks,
    inputText,
    setInputText,
    feedback,
    setFeedback,
    editingTask,
    setEditingTask,
    addTask,
    updateTask,
    deleteTask
  };
};
