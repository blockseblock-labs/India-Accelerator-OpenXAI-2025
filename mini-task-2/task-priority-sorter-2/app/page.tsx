"use client";
import { useState } from "react";
import TaskInput from "../components/TaskInput";
import TaskBoard from "../components/TaskBoard";

export default function Page() {
  const [tasks, setTasks] = useState<any[]>([]);

  const handleAddTask = (task: any) => {
    setTasks([...tasks, task]);
  };

  const handleDeleteTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold text-center mb-6">Task Manager</h1>
      <TaskInput onAddTask={handleAddTask} />
      <TaskBoard tasks={tasks} onDeleteTask={handleDeleteTask} />
    </main>
  );
}