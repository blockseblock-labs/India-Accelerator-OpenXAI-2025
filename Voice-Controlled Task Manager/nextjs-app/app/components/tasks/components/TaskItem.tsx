import { FaCheck, FaTrash, FaEdit, FaBell } from 'react-icons/fa';
import { formatDateTime, formatAMPM } from '../utils/dateUtils';
import { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onEdit
}) => {
  const handleEdit = () => {
    onEdit(task);
  };

  return (
    <li 
      key={task.id}
      className="group flex items-center justify-between py-3 px-4 hover:bg-gray-50 rounded-lg transition-colors"
    >
      <div className="flex items-center min-w-0">
        <button
          onClick={() => onToggle(task.id)}
          className={`flex-shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${
            task.completed 
              ? 'bg-green-500 border-green-500 text-white' 
              : 'border-gray-300 hover:border-blue-500'
          }`}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.completed && <FaCheck className="h-2.5 w-2.5" />}
        </button>
        
        <div className="min-w-0">
          <span 
            className={`block text-gray-900 ${task.completed ? 'line-through text-gray-500' : ''} truncate`}
          >
            {task.text}
          </span>
          
          {task.dueDate && (
            <div className="flex items-center text-xs text-gray-500 mt-1">
              <FaBell className="mr-1 text-yellow-500" />
              <span>
                {formatDateTime(task.dueDate, task.dueTime ? formatAMPM(task.dueTime) : null)}
              </span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleEdit}
          className="p-1.5 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50"
          aria-label="Edit task"
        >
          <FaEdit className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50"
          aria-label="Delete task"
        >
          <FaTrash className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
};

export default TaskItem;
