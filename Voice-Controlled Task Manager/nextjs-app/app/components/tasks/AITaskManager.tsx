'use client';

import React, { useCallback, useState } from 'react';
import { useTaskManager } from './hooks/useTaskManager';
import { useAITaskEnhancer } from './hooks/useAITaskEnhancer';
import { TaskForm } from './components/TaskForm';
import TaskList from './components/TaskList';
import { FaRobot, FaMagic } from 'react-icons/fa';

export const AITaskManager: React.FC = () => {
  const {
    tasks, inputText, setInputText, addTask, updateTask, deleteTask, toggleTask,
    dueDate, setDueDate, dueTime, setDueTime, editingTask, setEditingTask,
    handleSubmit, isListening, toggleListening, showTimePicker, setShowTimePicker,
    handleCancelEdit
  } = useTaskManager();

  const { enhanceTask, generateSubTasks, isProcessing } = useAITaskEnhancer();
  const [showAIOptions, setShowAIOptions] = useState(false);

  const handleAIEnhance = useCallback(async () => {
    const enhanced = await enhanceTask(inputText);
    if (enhanced) {
      setInputText(enhanced.text);
      if (enhanced.dueDate) setDueDate(new Date(enhanced.dueDate));
    }
  }, [inputText, enhanceTask, setInputText, setDueDate]);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">AI Task Manager</h1>
          <button
            onClick={() => setShowAIOptions(!showAIOptions)}
            className={`p-2 rounded-full ${showAIOptions ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
          >
            <FaRobot className="h-5 w-5 text-blue-600" />
          </button>
        </div>

        {showAIOptions && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <button
              onClick={handleAIEnhance}
              disabled={isProcessing}
              className="flex items-center px-3 py-1.5 text-sm bg-white border rounded-md hover:bg-blue-50"
            >
              <FaMagic className="mr-2" />
              {isProcessing ? 'Processing...' : 'Enhance Task'}
            </button>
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
          isEditing={!!editingTask}
          onCancelEdit={handleCancelEdit}
        />
      </div>

      <TaskList
        tasks={tasks}
        onToggle={toggleTask}
        onDelete={deleteTask}
        onEdit={setEditingTask}
      />
    </div>
  );
};

export default AITaskManager;
