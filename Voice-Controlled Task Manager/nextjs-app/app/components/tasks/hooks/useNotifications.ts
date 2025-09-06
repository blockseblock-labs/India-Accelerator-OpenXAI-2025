import { useState, useEffect, useCallback } from 'react';
import { Task } from '../types';

export const useNotifications = () => {
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      setShowPermissionRequest(false);
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, []);

  // Show a toast notification
  const showToast = useCallback((message: string, duration = 3000) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), duration);
  }, []);

  // Show a system notification
  const showNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (notificationPermission !== 'granted') return;
    
    try {
      const notification = new Notification(title, {
        icon: '/notification-icon.png',
        ...options
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Play notification sound if available
      if (typeof window !== 'undefined' && 'Audio' in window) {
        const audio = new Audio('/notification.mp3');
        audio.play().catch(console.error);
      }

      // Vibrate if supported
      if ('vibrate' in navigator) {
        navigator.vibrate(200);
      }

      // Auto-close after 10 seconds
      setTimeout(() => notification.close(), 10000);
    } catch (error) {
      console.error('Error showing notification:', error);
      // Fallback to toast if notification fails
      showToast(title);
    }
  }, [notificationPermission, showToast]);

  // Schedule task notifications
  const scheduleTaskNotifications = useCallback((tasks: Task[]) => {
    if (notificationPermission !== 'granted') return;

    tasks.forEach(task => {
      if (task.completed || !task.dueDate) return;
      
      const dueDateTime = new Date(task.dueDate);
      if (task.dueTime) {
        const [hours, minutes] = task.dueTime.split(':').map(Number);
        dueDateTime.setHours(hours, minutes, 0, 0);
      } else {
        dueDateTime.setHours(9, 0, 0, 0); // Default to 9 AM
      }
      
      const now = new Date();
      const timeUntilDue = dueDateTime.getTime() - now.getTime();
      
      if (timeUntilDue > 0) {
        setTimeout(() => {
          const notificationText = `Task Due: ${task.text}${task.dueTime ? ` at ${task.dueTime}` : ''}`;
          showNotification('Task Due', {
            body: notificationText,
            tag: `task-${task.id}`
          });
        }, timeUntilDue);
      }
    });
  }, [notificationPermission, showNotification]);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
      if (Notification.permission === 'default') {
        setShowPermissionRequest(true);
      }
    }
  }, []);

  return {
    notificationPermission,
    showPermissionRequest,
    toast,
    requestNotificationPermission,
    showToast,
    showNotification,
    scheduleTaskNotifications,
    setToast
  };
};
