export default function TaskBoard({ tasks, onDeleteTask }: any) {
  const categories = ["Work", "Study", "Personal", "Others"];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6 w-full">
      {categories.map((category) => (
        <div
          key={category}
          className="bg-gray-100 rounded-xl shadow-lg p-4 flex flex-col h-[80vh]"
        >
          <h2 className="text-lg font-semibold text-center mb-3">
            {category}
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3">
            {tasks
              .filter((task: any) => task.category === category)
              .map((task: any, index: number) => (
                <div
                  key={index}
                  className="p-3 bg-white rounded-lg shadow hover:shadow-md transition"
                >
                  <p className="font-medium">{task.text}</p>
                  {task.dueDate && (
                    <p className="text-xs text-gray-500 mt-1">
                      📅 {task.dueDate}
                    </p>
                  )}
                  <button
                    onClick={() => onDeleteTask(index)}
                    className="mt-2 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}