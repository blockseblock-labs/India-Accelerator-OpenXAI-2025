'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { FaInfoCircle } from 'react-icons/fa';
import { Task } from './types';
import { useTaskManager } from './hooks/useTaskManager';
import { useNotifications } from './hooks/useNotifications';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { TaskForm } from './components/TaskForm';
import TaskList from './components/TaskList';
import InstructionsPanel from './components/InstructionsPanel';
import NotificationBanner from './components/NotificationBanner';
import { TaskEditModal } from './components/TaskEditModal';

const VoiceTaskManager: React.FC = () => {
  // Task management state and handlers from useTaskManager
  const {
    tasks = [],
    inputText = '',
    setInputText = () => {},
    feedback = '',
    setFeedback = () => {},
    editingTask = null,
    addTask = () => {},
    updateTask = () => {},
    deleteTask = () => {},
    setEditingTask = () => {}
  } = useTaskManager();
  
  // Derive isEditing from editingTask
  const isEditing = !!editingTask;
  
  // Local state
  const [showInstructions, setShowInstructions] = useState(false);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [dueTime, setDueTime] = useState('');
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Handle task toggle
  const handleToggleTask = useCallback((taskId: string) => {
    const task = tasks?.find(t => t.id === taskId);
    if (task) {
      updateTask(taskId, { completed: !task.completed });
      setFeedback(`Task marked as ${task.completed ? 'incomplete' : 'complete'}`);
    }
  }, [tasks, updateTask, setFeedback]);

  // Delete task
  const handleDeleteTask = useCallback((taskId: string) => {
    if (typeof taskId === 'string') {
      deleteTask(taskId);
      setFeedback('Task deleted');
    }
  }, [deleteTask, setFeedback]);

  // Speech recognition
  const {
    notificationPermission,
    requestNotificationPermission,
    showNotification
  } = useNotifications();

  // Handle notification permission request
  const handleRequestPermission = useCallback(async () => {
    const hasPermission = await requestNotificationPermission();
    if (hasPermission) {
      setShowPermissionRequest(false);
      setFeedback('Notifications enabled!');
    }
  }, [requestNotificationPermission, setFeedback]);

  // Handle voice commands
  const handleVoiceCommand = useCallback((command: string): boolean => {
    const lowerCommand = command.toLowerCase().trim();
    
    // Add command
    const addMatch = lowerCommand.match(/^(add|create|new)\s+(.+)/i);
    if (addMatch) {
      const taskText = addMatch[2].trim();
      addTask(taskText, null, '');
      setFeedback(`Added task: ${taskText}`);
      return true;
    }
    
    // Toggle command
    const toggleMatch = lowerCommand.match(/^(complete|toggle|done|finish)\s+(.+)/i);
    if (toggleMatch) {
      const taskText = toggleMatch[2].trim();
      const task = tasks?.find(t => 
        t.text.toLowerCase().includes(taskText.toLowerCase())
      );
      if (task) {
        handleToggleTask(task.id);
        return true;
      }
    }
    
    // Delete command
    const deleteMatch = lowerCommand.match(/^(delete|remove|clear)\s+(.+)/i);
    if (deleteMatch) {
      const taskText = deleteMatch[2].trim();
      const task = tasks?.find(t => 
        t.text.toLowerCase().includes(taskText.toLowerCase())
      );
      if (task) {
        handleDeleteTask(task.id);
        return true;
      }
    }
    
    // Show help
    if (lowerCommand === 'help' || lowerCommand === 'what can i say') {
      setFeedback('Try saying: "add buy groceries", "complete buy milk", or "delete call mom"');
      return true;
    }
    
    return false;
  }, [tasks, addTask, handleToggleTask, handleDeleteTask, setFeedback]);

  // Initialize speech recognition
  const { isListening, toggleListening } = useSpeechRecognition(
    (text: string) => setInputText?.(text || ''),
    handleVoiceCommand,
    useCallback(() => {
      setFeedback?.('Could not access microphone. Please allow microphone access.');
    }, [setFeedback])
  );
  
  // Toggle instructions panel
  const toggleInstructions = useCallback(() => {
    setShowInstructions(prev => !prev);
  }, []);

  // Handle form submission
  const handleSubmit = useCallback((e: React.FormEvent & { reminder?: { enabled: boolean; minutesBefore: number } | null }) => {
    e.preventDefault();
    if (!inputText?.trim()) return;
    
    // Extract reminder data from the custom event
    const reminderData = 'reminder' in e ? e.reminder : null;
    
    if (editingTask) {
      updateTask(editingTask.id, {
        text: inputText,
        dueDate,
        dueTime,
        completed: tasks?.find(t => t.id === editingTask.id)?.completed || false,
        reminder: reminderData?.enabled ? {
          enabled: true,
          minutesBefore: reminderData.minutesBefore
        } : undefined
      });
      setEditingTask(null);
    } else {
      addTask(inputText, dueDate, dueTime, reminderData);
    }
    
    // Clear the form
    setInputText('');
    setDueDate(null);
    setDueTime('');
  }, [inputText, editingTask, updateTask, tasks, addTask, dueDate, dueTime, setEditingTask, setInputText]);

  // Handle task edit
  const handleEditTask = useCallback((task: Task | null) => {
    if (!task) return;
    
    setEditingTask({
      id: task.id,
      text: task.text,
      dueDate: task.dueDate || null,
      dueTime: task.dueTime || ''
    });
    setInputText(task.text);
    setDueDate(task.dueDate || null);
    setDueTime(task.dueTime || '');
  }, [setEditingTask, setInputText, setDueDate, setDueTime]);

  // Save edited task
  const handleSaveEdit = useCallback((updates: { text: string; dueDate: Date | null; dueTime: string }) => {
    if (!editingTask) return;
    
    updateTask(editingTask.id, {
      text: updates.text,
      dueDate: updates.dueDate,
      dueTime: updates.dueTime,
      completed: tasks.find(t => t.id === editingTask.id)?.completed || false
    });
    
    setEditingTask(null);
    setInputText('');
    setDueDate(null);
    setDueTime('');
  }, [editingTask, updateTask, tasks]);

  // Cancel editing
  const handleCancelEdit = useCallback(() => {
    setEditingTask(null);
    setInputText('');
    setDueDate(null);
    setDueTime('');
  }, [setEditingTask]);


  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      {/* Notification Banner */}
      <NotificationBanner
        notificationPermission={notificationPermission}
        showPermissionRequest={showPermissionRequest}
        requestNotificationPermission={requestNotificationPermission}
        setShowPermissionRequest={setShowPermissionRequest}
      />

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 sm:p-8">
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white sm:text-4xl mb-2">Task Manager</h1>
                <p className="text-lg text-blue-100">Manage your tasks with voice commands or text</p>
              </div>
              <button
                onClick={toggleInstructions}
                className="text-white hover:text-blue-200 flex items-center"
              >
                <FaInfoCircle className="mr-1" />
                {showInstructions ? 'Hide Instructions' : 'Show Instructions'}
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            {showInstructions && (
              <div className="mb-6">
                <InstructionsPanel 
                  showInstructions={showInstructions}
                  setShowInstructions={setShowInstructions}
                />
              </div>
            )}

            <TaskForm
              inputText={inputText}
              setInputText={setInputText}
              handleSubmit={handleSubmit}
              isListening={isListening}
              toggleListening={toggleListening}
              dueDate={dueDate}
              setDueDate={setDueDate}
              dueTime={dueTime}
              setDueTime={setDueTime}
              showTimePicker={showTimePicker}
              setShowTimePicker={setShowTimePicker}
              isEditing={isEditing}
              onCancelEdit={handleCancelEdit}
            />

            {feedback && (
              <div className="mt-4 p-3 bg-blue-50 text-blue-700 rounded">
                {feedback}
              </div>
            )}

            <TaskList
              tasks={tasks}
              toggleTask={handleToggleTask}
              deleteTask={handleDeleteTask}
              onEdit={handleEditTask}
              setEditingTask={handleEditTask}
              setEditText={setInputText}
              setEditDueDate={setDueDate}
              setEditDueTime={setDueTime}
            />

            {editingTask && (
              <TaskEditModal
                task={{
                  id: editingTask.id,
                  text: editingTask.text,
                  dueDate: editingTask.dueDate || null,
                  dueTime: editingTask.dueTime || ''
                }}
                onSave={handleSaveEdit}
                onCancel={handleCancelEdit}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceTaskManager;
