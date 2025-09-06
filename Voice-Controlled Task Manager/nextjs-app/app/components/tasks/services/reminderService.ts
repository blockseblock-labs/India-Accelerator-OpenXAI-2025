import { Task } from '../types';

export class ReminderService {
  private static instance: ReminderService;
  private reminders: Map<string, NodeJS.Timeout> = new Map();
  private notificationPermission: NotificationPermission = 'default';
  private notificationSound = '/sounds/notification.mp3';

  private constructor() {
    this.requestNotificationPermission();
  }

  public static getInstance(): ReminderService {
    if (!ReminderService.instance) {
      ReminderService.instance = new ReminderService();
    }
    return ReminderService.instance;
  }

  private async requestNotificationPermission(): Promise<void> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.notificationPermission = await Notification.requestPermission();
    }
  }

  private playNotificationSound(): void {
    if (typeof Audio !== 'undefined') {
      const audio = new Audio(this.notificationSound);
      audio.play().catch(e => console.warn('Could not play notification sound:', e));
    }
  }

  private showNotification(task: Task): void {
    if (this.notificationPermission !== 'granted') return;

    const title = `🔔 Reminder: ${task.text}`;
    const options: NotificationOptions & { [key: string]: any } = {
      body: 'Your task is due soon!',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      data: {
        taskId: task.id,
        timestamp: new Date().getTime()
      },
      // @ts-ignore - vibrate is not in the TypeScript type but works in browsers
      vibrate: [200, 100, 200]
    };

    new Notification(title, options);
    this.playNotificationSound();
  }

  public scheduleReminder(task: Task, minutesBefore: number = 15): void {
    if (!task.dueDate) return;

    const dueDate = new Date(task.dueDate);
    const reminderTime = new Date(dueDate.getTime() - minutesBefore * 60 * 1000);
    const now = new Date();

    // If the reminder time is in the past, don't schedule it
    if (reminderTime <= now) return;

    // Clear any existing reminder for this task
    this.clearReminder(task.id);

    // Schedule the new reminder
    const timeUntilReminder = reminderTime.getTime() - now.getTime();
    
    const timeoutId = setTimeout(() => {
      this.showNotification(task);
      this.reminders.delete(task.id);
    }, timeUntilReminder);

    this.reminders.set(task.id, timeoutId);
  }

  public clearReminder(taskId: string): void {
    const timeoutId = this.reminders.get(taskId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.reminders.delete(taskId);
    }
  }

  public clearAllReminders(): void {
    this.reminders.forEach((timeoutId) => {
      clearTimeout(timeoutId);
    });
    this.reminders.clear();
  }

  // For handling page visibility changes
  public handleVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      // Page is now visible, could re-schedule any missed reminders
      // Implementation depends on your app's state management
    }
  }
}

// Initialize the service when the module loads
const reminderService = ReminderService.getInstance();

export default reminderService;
