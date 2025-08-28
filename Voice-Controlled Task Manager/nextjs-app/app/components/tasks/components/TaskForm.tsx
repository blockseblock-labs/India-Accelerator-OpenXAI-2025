import { useState } from 'react';
import { FaMicrophone, FaCalendarAlt, FaTimes } from 'react-icons/fa';
import { TaskFormProps } from '../types';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

export const TaskForm: React.FC<TaskFormProps> = ({
  inputText,
  setInputText,
  handleSubmit,
  isListening,
  toggleListening,
  dueDate,
  setDueDate,
  dueTime,
  setDueTime,
  showTimePicker,
  setShowTimePicker,
  isEditing = false,
  onCancelEdit = () => {}
}) => {
  const openDatePicker = () => setShowTimePicker(true);
  const closeDatePicker = () => setShowTimePicker(false);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDueDate(e.target.valueAsDate);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDueTime(e.target.value);
  };

  const clearDueDateTime = () => {
    setDueDate(null);
    setDueTime('');
    closeDatePicker();
  };

  return (
    <div className="space-y-4">
      <form 
        onSubmit={handleSubmit} 
        className="space-y-4"
        noValidate
      >
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              disabled={isListening}
              aria-label="Task input"
            />
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2 rounded-lg ${
                isListening ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
              } hover:bg-gray-200 transition-colors`}
              title={isListening ? 'Stop listening' : 'Use voice input'}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            >
              <FaMicrophone />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={openDatePicker}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FaCalendarAlt className="text-gray-500" />
                <span>Add due date</span>
              </button>

              <Transition appear show={showTimePicker} as={Fragment}>
                <Dialog as="div" className="relative z-50" onClose={closeDatePicker}>
                  <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                  >
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
                  </Transition.Child>

                  <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                      <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                      >
                        <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                          <Dialog.Title
                            as="h3"
                            className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center"
                          >
                            <span>Set Due Date & Time</span>
                            <button
                              type="button"
                              className="text-gray-400 hover:text-gray-500"
                              onClick={closeDatePicker}
                            >
                              <FaTimes className="h-5 w-5" />
                            </button>
                          </Dialog.Title>

                          <div className="mt-4 space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date
                              </label>
                              <input
                                type="date"
                                value={dueDate ? dueDate.toISOString().split('T')[0] : ''}
                                onChange={handleDateChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Time
                              </label>
                              <input
                                type="time"
                                value={dueTime || ''}
                                onChange={handleTimeChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                              />
                            </div>

                            <div className="flex justify-between pt-4">
                              <button
                                type="button"
                                onClick={clearDueDateTime}
                                className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md"
                              >
                                Clear
                              </button>
                              <div className="space-x-3">
                                <button
                                  type="button"
                                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                                  onClick={closeDatePicker}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                  onClick={closeDatePicker}
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>
                        </Dialog.Panel>
                      </Transition.Child>
                    </div>
                  </div>
                </Dialog>
              </Transition>
            </div>

            <div className="flex items-center space-x-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {isEditing ? 'Update' : 'Add Task'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
