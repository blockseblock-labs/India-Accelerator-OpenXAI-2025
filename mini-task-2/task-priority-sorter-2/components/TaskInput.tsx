import { useState } from "react";

export default function TaskInput({ onAddTask }: any) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("Work");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddTask({ text, category, dueDate });
    setText("");
    setDueDate("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col md:flex-row gap-3 items-center mb-6"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter task..."
        className="flex-1 border rounded-lg px-4 py-2 shadow-sm focus:ring focus:ring-blue-300"
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="border rounded-lg px-3 py-2 shadow-sm"
      >
        <option>Work</option>
        <option>Study</option>
        <option>Personal</option>
        <option>Others</option>
      </select>

      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        className="border rounded-lg px-3 py-2 shadow-sm"
      />

      <button
        type="submit"
        className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
      >
        Add Task
      </button>
    </form>
  );
}