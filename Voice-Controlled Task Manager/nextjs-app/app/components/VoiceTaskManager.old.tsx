'use client'

import { useState, useEffect, useRef, useCallback } from 'react';
import { FaMicrophone, FaTrash, FaStop, FaCheck, FaCalendarAlt, FaInfoCircle, FaEdit, FaTimes, FaChevronUp, FaChevronDown, FaCaretUp, FaCaretDown, FaPlus, FaLightbulb, FaCheckCircle, FaTimesCircle, FaBell } from 'react-icons/fa';
import { parse } from 'chrono-node';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: Date | null;
  dueTime?: string | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: Event) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
  item(index: number): SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

const formatTime = (time24: string) => {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  return `${hours.padStart(2, '0')}:${minutes || '00'}`;
};

const formatDate = (date: Date) => {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

const formatDateTime = (date: Date, time?: string | null) => {
  if (!date) return '';
  const dateStr = formatDate(date);
  if (!time) return dateStr;
  return `${dateStr} at ${formatTime(time)}`;
};

export default function VoiceTaskManager() {
  // Load tasks from localStorage on initial render
  const loadTasks = (): Task[] => {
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

  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [toast, setToast] = useState<{message: string; visible: boolean}>({message: '', visible: false});
  const [hasMounted, setHasMounted] = useState(false);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [dueTime, setDueTime] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingTask, setEditingTask] = useState<{id: string; text: string; dueDate: Date | null; dueTime: string} | null>(null);
  const [editText, setEditText] = useState('');
  const [editDueDate, setEditDueDate] = useState<Date | null>(null);
  const [editDueTime, setEditDueTime] = useState('');
  const [showEditTimePicker, setShowEditTimePicker] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const requestNotificationPermission = useCallback(async () => {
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

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
      if (Notification.permission === 'default') {
        setShowPermissionRequest(true);
      }
    }
  }, []);

  useEffect(() => {
    if (notificationPermission !== 'granted') return;
    
    // Clear existing timeouts
    const timeouts: NodeJS.Timeout[] = [];
    
    tasks.forEach(task => {
      if (task.completed || !task.dueDate) return;
      
      const dueDateTime = new Date(task.dueDate);
      if (task.dueTime) {
        const [hours, minutes] = task.dueTime.split(':').map(Number);
        dueDateTime.setHours(hours, minutes, 0, 0);
      } else {
        // Default to 9 AM if no time specified
        dueDateTime.setHours(9, 0, 0, 0);
      }
      
      const now = new Date();
      const timeUntilDue = dueDateTime.getTime() - now.getTime();
      
      // Only schedule if due in the future
      if (timeUntilDue > 0) {
        const timeout = setTimeout(() => {
          const notificationText = `Task Due: ${task.text}${task.dueTime ? ` at ${task.dueTime}` : ''}`;
          console.log(`[Task Notification] ${notificationText}`);
          
          console.log('Current notification permission:', Notification.permission);
          console.log('Notification icon path:', '/notification-icon.png');
          
          // Try to show browser notification
          try {
            if (Notification.permission === 'granted') {
              console.log('Creating notification with granted permission');
              // Show in-app toast
              setToast({
                message: notificationText,
                visible: true
              });
            } else if (Notification.permission !== 'denied') {
              console.log('Requesting notification permission...');
              Notification.requestPermission().then(permission => {
                console.log('Permission result:', permission);
                if (permission === 'granted') {
                  // Show in-app toast
                  setToast({
                    message: notificationText,
                    visible: true
                  });
                } else {
                  console.log('Notification permission denied, falling back to alert');
                  alert(notificationText);
                }
              }).catch(err => {
                console.error('Error requesting notification permission:', err);
                alert('Error showing notification: ' + err.message);
              });
            } else {
              console.log('Notification permission was previously denied');
              alert(notificationText);
            }
          } catch (error) {
            console.error('Error showing notification:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            alert('Error showing notification: ' + errorMessage);
          }
        }, timeUntilDue);
        
        timeouts.push(timeout);
      }
    });
    
    // Cleanup function to clear timeouts
    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [tasks, notificationPermission]);

  useEffect(() => {
    setTasks(loadTasks());
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }
  }, [tasks, hasMounted]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join('');
          setInputText(transcript);
        };
        
        recognition.onerror = (event: Event) => {
          console.error('Speech recognition error', event);
          setFeedback('Error occurred in recognition');
        };
        
        recognitionRef.current = recognition;
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const addTask = (text: string) => {
    if (!text.trim()) return;
    
    const parsedDate = parse(text)[0];
    let taskText = text;
    let taskDueDate = dueDate;
    let taskDueTime = dueTime || null;
  
    if (parsedDate && !taskDueDate) {
      const parsedDateObj = parsedDate.start.date();
      if (parsedDateObj) {
        taskDueDate = parsedDateObj;
        taskText = text.replace(parsedDate.text, '').trim();
      }
    }
    
    if (!taskDueTime) {
      const { time, cleanedText } = parseTimeFromText(taskText);
      if (time) {
        taskDueTime = time;
        taskText = cleanedText;
      }
    }
  
    const newTask: Task = { 
      id: Date.now().toString(), 
      text: taskText, 
      completed: false,
      dueDate: taskDueDate ? new Date(taskDueDate) : null,
      dueTime: taskDueTime
    };
    
    setTasks(prevTasks => [...prevTasks, newTask]);
    setInputText('');
    setDueDate(null);
    setDueTime('');
    
    let feedbackText = `Added: ${taskText}`;
    if (taskDueDate) {
      const formattedDate = formatDate(new Date(taskDueDate));
      const timePart = taskDueTime ? ` at ${formatAMPM(taskDueTime)}` : '';
      feedbackText += ` (due ${formattedDate}${timePart})`;
    } else if (taskDueTime) {
      feedbackText += ` (due at ${formatAMPM(taskDueTime)})`;
    }
    setFeedback(feedbackText);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        // If task is being marked as completed, clear any scheduled notifications
        if (!task.completed && notificationPermission === 'granted') {
          // Notifications are cleared automatically when the page is closed
          // We're handling this through the cleanup in the effect
        }
        return { ...task, completed: !task.completed };
      }
      return task;
    }));
  };

  const deleteTask = (id: string) => {
    // Notifications will be cleaned up in the effect's cleanup function
    setTasks(tasks.filter(task => task.id !== id));
  };

  const startEditing = (task: Task) => {
    setEditingTask({
      id: task.id,
      text: task.text,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      dueTime: task.dueTime || ''
    });
    setEditText(task.text);
    setEditDueDate(task.dueDate ? new Date(task.dueDate) : null);
    setEditDueTime(task.dueTime || '');
  };

  const saveEdit = () => {
    if (!editingTask) return;
    
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === editingTask.id
          ? {
              ...task,
              text: editText,
              dueDate: editDueDate,
              dueTime: editDueTime
            }
          : task
      )
    );
    
    setEditingTask(null);
    setEditText('');
    setEditDueDate(null);
    setEditDueTime('');
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditText('');
    setEditDueDate(null);
    setEditDueTime('');
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      setFeedback('Listening...');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      saveEdit();
    } else {
      addTask(inputText);
    }
  };

  const parseTimeFromText = (text: string) => {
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

  const formatAMPM = (time24: string) => {
    if (!time24) return '';
    
    let [hours, minutes] = time24.split(':');
    let period = 'AM';
    let hour = parseInt(hours, 10);
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) hour -= 12;
    } else if (hour === 0) {
      hour = 12;
    }
    
    return `${hour}:${minutes || '00'} ${period}`;
  };

  const findMatchingTask = (action: string, text: string) => {
    const lowerText = text.toLowerCase();
    const matchingTasks = tasks.filter(task => 
      task.text.toLowerCase().includes(lowerText)
    );
    
    if (matchingTasks.length === 0) return null;
    if (matchingTasks.length === 1) return matchingTasks[0];
    
    // If multiple matches, find the one that's not completed for 'complete' action
    // or the one that's completed for 'delete' action
    if (action === 'complete') {
      return matchingTasks.find(task => !task.completed) || matchingTasks[0];
    } else {
      return matchingTasks[0];
    }
  };

  const handleVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase().trim();
    
    // Check for add command first
    const addMatch = lowerCommand.match(/^(add|create|new)\s+(.+)/i);
    if (addMatch) {
      const taskText = addMatch[2].trim();
      addTask(taskText);
      return true;
    }
    
    // Check for complete/delete commands
    const completeMatch = lowerCommand.match(/^(complete|mark as done|finish|done|check off)\s+(.+)/i);
    const deleteMatch = lowerCommand.match(/^(delete|remove|cancel|clear)\s+(.+)/i);
    
    if (completeMatch) {
      const taskText = completeMatch[2].trim();
      const task = findMatchingTask('complete', taskText);
      if (task) {
        toggleTask(task.id);
        setFeedback(`Marked as completed: ${task.text}`);
      } else {
        setFeedback(`Couldn't find task: ${taskText}`);
      }
      return true;
    } 
    
    if (deleteMatch) {
      const taskText = deleteMatch[2].trim();
      const task = findMatchingTask('delete', taskText);
      if (task) {
        deleteTask(task.id);
        setFeedback(`Deleted task: ${task.text}`);
      } else {
        setFeedback(`Couldn't find task to delete: ${taskText}`);
      }
      return true;
    }
    
    return false;
  };

  useEffect(() => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('')
          .trim();
        
        setInputText(transcript);
        
        if (event.results[0].isFinal && transcript) {
          // First try to handle as a command (add/complete/delete)
          if (!handleVoiceCommand(transcript)) {
            // If not a command, treat as a new task (without the word 'add' if present)
            const taskText = transcript.replace(/^\s*(add|create|new)\s+/i, '').trim();
            if (taskText) {
              addTask(taskText);
            }
          }
          setInputText('');
        }
      };
      
      recognitionRef.current.onend = () => {
        if (isListening) {
          recognitionRef.current?.start();
        }
      };
    }
  }, [isListening]);

  // Notification Banner Component
  const NotificationBanner = () => {
    if (!showPermissionRequest && notificationPermission !== 'denied') return null;
    
    const isDenied = notificationPermission === 'denied';
    const bannerClass = isDenied 
      ? 'max-w-3xl mx-auto mb-6 rounded-lg p-4 bg-red-50 border border-red-200'
      : 'max-w-3xl mx-auto mb-6 rounded-lg p-4 bg-blue-50 border border-blue-200';
    
    return (
      <div className={bannerClass}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {isDenied ? (
              <FaTimesCircle className="h-5 w-5 text-red-400" />
            ) : (
              <FaBell className="h-5 w-5 text-blue-400" />
            )}
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-medium">
              {isDenied ? 'Notifications are disabled' : 'Enable task reminders'}
            </h3>
            <div className="mt-1 text-sm text-gray-600">
              {isDenied 
                ? 'You have disabled notifications. To receive task reminders, please enable notifications in your browser settings.'
                : 'Get notified when tasks are due. Your data stays in your browser.'}
            </div>
            <div className="mt-2">
              {!isDenied && (
                <button
                  type="button"
                  onClick={requestNotificationPermission}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Enable notifications
                </button>
              )}
              {isDenied && (
                <div className="text-xs text-gray-500 mt-1">
                  Check your browser settings to enable notifications
                </div>
              )}
            </div>
          </div>
          <div className="ml-4 flex-shrink-0">
            <button
              type="button"
              className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
              onClick={() => setShowPermissionRequest(false)}
            >
              <span className="sr-only">Dismiss</span>
              <FaTimes className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <NotificationBanner />
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 sm:p-8">
            <div className="flex flex-col items-center text-center mb-4">
              <h1 className="text-3xl font-bold text-white sm:text-4xl mb-2">Voice Task Manager</h1>
              <p className="text-lg text-blue-100">Manage your tasks with voice commands or text</p>
            </div>
            
            <div className="flex justify-between items-center mt-6">
              <div className="flex items-center gap-2">
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="px-6 py-6 sm:px-8">
            {/* Feedback Message */}
            {feedback && (
              <div className="mb-6 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm flex items-center">
                <FaInfoCircle className="flex-shrink-0 mr-2" />
                <span>{feedback}</span>
              </div>
            )}

            {/* Instructions Toggle */}
            <div className="mb-6">
              <button
                onClick={() => setShowInstructions(!showInstructions)}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center justify-center gap-1.5 mx-auto px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                aria-expanded={showInstructions}
              >
                {showInstructions ? (
                  <>
                    <FaChevronUp size={14} />
                    <span>Hide Instructions</span>
                  </>
                ) : (
                  <>
                    <FaInfoCircle size={14} />
                    <span>Show Instructions</span>
                  </>
                )}
              </button>
              
              {showInstructions && (
                <div className="mt-4 p-6 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">📋 Voice Task Manager Guide</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Voice Commands */}
                    <div className="space-y-6">
                      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
                          <FaMicrophone className="mr-2 text-blue-600" />
                          Voice Commands
                        </h4>
                        <ul className="space-y-2.5 text-gray-700">
                          <li className="flex items-start">
                            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Add</span>
                            <span>"Add [task]" or just say your task</span>
                          </li>
                          <li className="flex items-start">
                            <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Complete</span>
                            <span>"Complete [task name]", "Mark [task] as done", "Finish [task]", or "Done with [task]"</span>
                          </li>
                          <li className="flex items-start">
                            <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Delete</span>
                            <span>"Delete [task name]", "Remove [task]", "Erase [task]", or "Clear [task]"</span>
                          </li>
                          <li className="flex items-start">
                            <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Edit</span>
                            <span>"Edit [task] to [new task]" or "Change [task] to [new task]"</span>
                          </li>
                          <li className="pt-2 text-sm text-gray-500">
                            Click the <FaMicrophone className="inline mx-1" /> button to toggle voice input
                          </li>
                        </ul>
                      </div>

                      {/* Date & Time */}
                      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
                          <FaBell className="mr-2 text-blue-600" />
                          Alerts & Reminders
                        </h4>
                        <ul className="space-y-2.5 text-gray-700">
                          <li className="flex items-start">
                            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Automatic Alerts</span>
                            <span>You'll receive a browser notification when tasks are due</span>
                          </li>
                          <li className="space-y-2">
                            <div className="flex items-start">
                              <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Time Formats</span>
                              <span className="text-sm font-medium text-gray-700">Supported Time Inputs:</span>
                            </div>
                            <div className="ml-16 space-y-1.5">
                              <div className="flex items-baseline">
                                <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">tomorrow at 5pm</span>
                                <span className="ml-2 text-xs text-gray-500">→ Sets 5:00 PM tomorrow</span>
                              </div>
                              <div className="flex items-baseline">
                                <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">at 15:30</span>
                                <span className="ml-2 text-xs text-gray-500">→ 24-hour format supported</span>
                              </div>
                              <div className="flex items-baseline">
                                <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">12 hours</span>
                                <span className="ml-2 text-xs text-gray-500">→ Converts to 12:00 PM</span>
                              </div>
                              <div className="flex items-baseline">
                                <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">at 9</span>
                                <span className="ml-2 text-xs text-gray-500">→ 9:00 AM (auto-detected)</span>
                              </div>
                              <div className="flex items-baseline">
                                <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">in 2 hours</span>
                                <span className="ml-2 text-xs text-gray-500">→ Relative time calculation</span>
                              </div>
                            </div>
                          </li>
                          <li className="pt-2 text-sm text-gray-500">
                            <FaBell className="inline mr-1 text-yellow-500" /> Notifications must be enabled in your browser
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Tips & Tricks */}
                    <div className="space-y-6">
                      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
                          <FaLightbulb className="mr-2 text-yellow-500" />
                          Tips & Tricks
                        </h4>
                        <ul className="space-y-3 text-gray-700">
                          <li className="flex items-start">
                            <span className="text-blue-500 mr-2">•</span>
                            <div>
                              <span className="font-medium">Natural Language:</span>
                              <p className="text-sm text-gray-600">"Remind me to call John in 2 hours" or "Schedule meeting for next week"</p>
                            </div>
                          </li>
                          <li className="flex items-start">
                            <span className="text-blue-500 mr-2">•</span>
                            <div>
                              <span className="font-medium">Editing:</span>
                              <p className="text-sm text-gray-600">Click on any task to edit its text, date, or time</p>
                            </div>
                          </li>
                          <li className="flex items-start">
                            <span className="text-blue-500 mr-2">•</span>
                            <div>
                              <span className="font-medium">Keyboard Shortcuts:</span>
                              <p className="text-sm text-gray-600">Press Enter to add/update tasks, Escape to cancel</p>
                            </div>
                          </li>
                        </ul>
                      </div>

                      {/* Browser Support */}
                      <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                        <h4 className="font-semibold text-blue-800 text-lg mb-2 flex items-center">
                          <FaInfoCircle className="mr-2 text-blue-600" />
                          Browser Support
                        </h4>
                        <p className="text-sm text-blue-700 mb-3">For best experience, use Chrome or Microsoft Edge with a working microphone.</p>
                        <div className="text-xs text-blue-600 space-y-1">
                          <p className="flex items-center"><FaCheckCircle className="mr-1.5 text-green-500" /> Chrome (recommended)</p>
                          <p className="flex items-center"><FaCheckCircle className="mr-1.5 text-green-500" /> Microsoft Edge</p>
                          <p className="flex items-center text-gray-500"><FaTimesCircle className="mr-1.5" /> Safari (limited support)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Task Input */}
            <form onSubmit={handleSubmit} className="mb-8">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    value={editingTask ? editText : inputText}
                    onChange={(e) => editingTask ? setEditText(e.target.value) : setInputText(e.target.value)}
                    placeholder={editingTask ? 'Edit your task...' : 'Add a new task...'}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    aria-label={editingTask ? 'Edit task' : 'Add new task'}
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-1">
                    <button
                      type="button"
                      onClick={toggleListening}
                      className={`p-2 rounded-full ${isListening ? 'text-red-500' : 'text-gray-400 hover:text-blue-600'}`}
                      title={isListening ? 'Stop listening' : 'Start voice input'}
                      aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                    >
                      {isListening ? (
                        <span className="flex items-center">
                          <span className="relative flex h-3 w-3 mr-1">
                            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                          </span>
                        </span>
                      ) : (
                        <FaMicrophone className="h-5 w-5" />
                      )}
                    </button>
                    
                    {!editingTask && (
                      <button
                        type="button"
                        onClick={() => setShowTimePicker(!showTimePicker)}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded-full"
                        title="Set due date"
                        aria-label="Set due date"
                      >
                        <FaCalendarAlt className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                  
                  {showTimePicker && (
                    <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64">
                      <div className="mb-3">
                        <DatePicker
                          selected={dueDate}
                          onChange={(date) => {
                            setDueDate(date);
                            if (!date) setShowTimePicker(false);
                          }}
                          placeholderText="Select date"
                          className="w-full p-2 border rounded text-gray-900"
                          minDate={new Date()}
                        />
                      </div>
                      <div className="flex items-center">
                        <input
                          type="time"
                          value={dueTime}
                          onChange={(e) => setDueTime(e.target.value)}
                          className="flex-1 p-2 border rounded text-gray-900"
                        />
                        <button
                          type="button"
                          onClick={() => setShowTimePicker(false)}
                          className="ml-2 p-2 text-gray-500 hover:text-gray-700"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                  {editingTask ? 'Update' : 'Add Task'}
                </button>
                
                {editingTask && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-4 py-3 text-gray-600 hover:text-gray-800 font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
              
              {editingTask && (
                <div className="mt-3 flex items-center space-x-2">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowEditTimePicker(!showEditTimePicker)}
                      className="flex items-center text-sm text-gray-600 hover:text-blue-600"
                    >
                      <FaCalendarAlt className="mr-1.5 h-4 w-4" />
                      {editDueDate || editDueTime ? (
                        <span>{formatDateTime(editDueDate || new Date(), editDueTime)}</span>
                      ) : (
                        <span>Add due date</span>
                      )}
                      <FaCaretDown className="ml-1 h-3 w-3" />
                    </button>
                    
                    {showEditTimePicker && (
                      <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64">
                        <div className="mb-3">
                          <DatePicker
                            selected={editDueDate}
                            onChange={(date) => setEditDueDate(date)}
                            placeholderText="Select date"
                            className="w-full p-2 border rounded text-gray-900"
                            minDate={new Date()}
                          />
                        </div>
                        <div className="flex items-center">
                          <input
                            type="time"
                            value={editDueTime}
                            onChange={(e) => setEditDueTime(e.target.value)}
                            className="flex-1 p-2 border rounded text-gray-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEditDueDate(null);
                              setEditDueTime('');
                              setShowEditTimePicker(false);
                            }}
                            className="ml-2 p-2 text-gray-500 hover:text-gray-700"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </form>

            {/* Task List */}
            {tasks.length > 0 ? (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`group flex items-start p-4 bg-white border rounded-lg hover:shadow-md transition-shadow ${
                      task.completed ? 'border-green-200 bg-green-50' : 'border-gray-200'
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full border-2 ${
                        task.completed
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 hover:border-blue-500'
                      } transition-colors`}
                      aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                    >
                      {task.completed && <FaCheck className="h-3 w-3" />}
                    </button>
                    
                    <div className="ml-3 flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          task.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                        }`}
                      >
                        {task.text}
                      </p>
                      
                      {(task.dueDate || task.dueTime) && (
                        <div className="mt-1 flex items-center text-xs text-gray-500">
                          <FaCalendarAlt className="mr-1 h-3 w-3 flex-shrink-0" />
                          <span>{formatDateTime(task.dueDate || new Date(), task.dueTime)}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-4 flex-shrink-0 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEditing(task)}
                        className="text-gray-400 hover:text-blue-600 p-1.5 rounded-full hover:bg-blue-50 transition-colors"
                        title="Edit task"
                        aria-label="Edit task"
                      >
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-gray-400 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                        title="Delete task"
                        aria-label="Delete task"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
                  <svg
                    className="h-full w-full"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No tasks yet</h3>
                <p className="text-gray-500 mb-6">Get started by adding a new task</p>
                <button
                  type="button"
                  onClick={() => {
                    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                    input?.focus();
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Add your first task
                </button>
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="mt-8 pt-5 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
              <p>Voice commands work best in Chrome and Edge</p>
              <div className="mt-3 md:mt-0">
                <button
                  onClick={toggleListening}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
                    isListening 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                  } transition-colors`}
                >
                  {isListening ? (
                    <>
                      <span className="flex h-2 w-2 mr-2">
                        <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                      Listening...
                    </>
                  ) : (
                    <>
                      <FaMicrophone className="mr-1.5 h-3.5 w-3.5" />
                      Try voice command
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Toast Notification */}
      {toast.visible && (
        <div className="fixed bottom-6 right-6 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3 animate-fade-in-up">
          <FaBell className="text-white" />
          <span>{toast.message}</span>
          <button 
            onClick={() => setToast({...toast, visible: false})}
            className="ml-2 text-white hover:text-blue-200"
          >
            <FaTimes />
          </button>
        </div>
      )}
      
      <style jsx global>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
