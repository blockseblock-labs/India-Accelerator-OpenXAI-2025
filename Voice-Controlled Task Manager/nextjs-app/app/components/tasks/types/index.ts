export interface Reminder {
  enabled: boolean;
  minutesBefore: number;
  scheduledAt?: Date;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: Date | null;
  dueTime?: string | null;
  reminder?: {
    enabled: boolean;
    minutesBefore: number;
    scheduledAt?: Date;
  }
}

export interface Toast {
  message: string;
  visible: boolean;
}

export interface TaskFormProps {
  inputText: string;
  setInputText: (text: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  isListening: boolean;
  toggleListening: () => void;
  dueDate: Date | null;
  setDueDate: (date: Date | null) => void;
  dueTime: string;
  setDueTime: (time: string) => void;
  showTimePicker: boolean;
  setShowTimePicker: (show: boolean) => void;
  editingTask: {
    id: string;
    text: string;
    dueDate: Date | null;
    dueTime: string;
  } | null;
  editText: string;
  setEditText: (text: string) => void;
  editDueDate: Date | null;
  setEditDueDate: (date: Date | null) => void;
  editDueTime: string;
  setEditDueTime: (time: string) => void;
  showEditTimePicker: boolean;
  setShowEditTimePicker: (show: boolean) => void;
}

export interface TaskListProps {
  tasks: Task[];
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setEditingTask: (task: Task | null) => void;
  setEditText: (text: string) => void;
  setEditDueDate: (date: Date | null) => void;
  setEditDueTime: (time: string) => void;
}

export interface TaskItemProps {
  task: Task;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setEditingTask: (task: Task | null) => void;
  setEditText: (text: string) => void;
  setEditDueDate: (date: Date | null) => void;
  setEditDueTime: (time: string) => void;
}

export interface InstructionsPanelProps {
  showInstructions: boolean;
  setShowInstructions: (show: boolean) => void;
}

export interface NotificationBannerProps {
  notificationPermission: NotificationPermission;
  showPermissionRequest: boolean;
  requestNotificationPermission: () => Promise<boolean>;
  setShowPermissionRequest: (show: boolean) => void;
}
