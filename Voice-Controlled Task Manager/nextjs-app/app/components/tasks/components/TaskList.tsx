import { Task, TaskListProps } from '../types';
import TaskItem from './TaskItem';

interface TaskListPropsExtended extends Omit<TaskListProps, 'onEdit'> {
  onEdit: (task: Task | null) => void;
  setEditingTask?: (task: Task | null) => void;
  setEditText?: (text: string) => void;
  setEditDueDate?: (date: Date | null) => void;
  setEditDueTime?: (time: string) => void;
}

const TaskList: React.FC<TaskListPropsExtended> = ({
  tasks = [],
  toggleTask = () => {},
  deleteTask = () => {},
  onEdit = () => {},
  setEditingTask,
  setEditText,
  setEditDueDate,
  setEditDueTime
}) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No tasks yet. Add one above to get started!</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-200">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
};

export default TaskList;
