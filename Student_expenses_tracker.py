// components/SmartExpensePlanner.tsx
import React, { useState } from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

// -------------------------------------------------
// Utils (logic helpers)
// -------------------------------------------------
function categorizeExpense(desc: string): string {
  const categories: Record<string, string[]> = {
    Food: ["swiggy", "zomato", "pizza", "restaurant", "burger", "dinner", "lunch"],
    Travel: ["uber", "ola", "auto", "train", "bus", "flight", "cab"],
    Study: ["book", "pen", "tuition", "notebook", "course", "exam"],
    Entertainment: ["movie", "netflix", "prime", "game", "music"],
    Other: [],
  };

  const text = desc.toLowerCase();
  for (const [cat, words] of Object.entries(categories)) {
    if (words.some((w) => text.includes(w))) {
      return cat;
    }
  }
  return "Other";
}

function calcSavings(income: number, expenses: Expense[], goal: number): string {
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const savings = income - spent;

  if (savings >= goal) {
    return ✅ Nice! You'll save ₹${savings}, goal achieved.;
  }
  return ⚠ Careful! Only ₹${savings} left, goal was ₹${goal}.;
}

function getMoneyTips(expenses: Expense[]): string[] {
  const totals: Record<string, number> = {};
  expenses.forEach((e) => (totals[e.category] = (totals[e.category] || 0) + e.amount));

  const overall = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
  const tips: string[] = [];

  if ((totals["Food"] || 0) > overall * 0.4)
    tips.push("🍔 Too much on food apps! Maybe cook 2-3 meals at home.");
  if ((totals["Travel"] || 0) > overall * 0.3)
    tips.push("🚗 Travel costs are high. Can you share rides or use a bus?");
  if ((totals["Entertainment"] || 0) > overall * 0.3)
    tips.push("🎮 Chill! Entertainment is heavy this month. Set a cap.");
  if (tips.length === 0) tips.push("✅ Balanced spending. Keep it up!");

  return tips;
}

// -------------------------------------------------
// Types
// -------------------------------------------------
interface Expense {
  date: string;
  description: string;
  amount: number;
  category: string;
}

// -------------------------------------------------
// Component
// -------------------------------------------------
const SmartExpensePlanner: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState(5000);
  const [goal, setGoal] = useState(2000);

  // Form inputs
  const [desc, setDesc] = useState("");
  const [amt, setAmt] = useState(0);

  const addExpense = () => {
    if (!desc.trim() || amt <= 0) {
      alert("Please add a description & valid amount");
      return;
    }
    const category = categorizeExpense(desc);
    const newExp: Expense = {
      date: new Date().toISOString().split("T")[0],
      description: desc,
      amount: amt,
      category,
    };
    setExpenses([...expenses, newExp]);
    setDesc("");
    setAmt(0);
  };

  // Summarize categories
  const summary: Record<string, number> = {};
  expenses.forEach((e) => (summary[e.category] = (summary[e.category] || 0) + e.amount));

  const pieData = {
    labels: Object.keys(summary),
    datasets: [
      {
        data: Object.values(summary),
        backgroundColor: ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#8b5cf6"],
      },
    ],
  };

  const barData = {
    labels: Object.keys(summary),
    datasets: [
      {
        label: "₹ Spent",
        data: Object.values(summary),
        backgroundColor: "#3b82f6",
      },
    ],
  };

  return (
    <div className="max-w-2xl mx-auto p-6 font-sans">
      <h1 className="text-3xl font-bold mb-6">💸 Smart Student Planner</h1>

      {/* Income + Goal */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <h2 className="font-semibold mb-2">📊 Monthly Setup</h2>
        <label className="block mb-1">Monthly Income (₹)</label>
        <input
          type="number"
          value={income}
          onChange={(e) => setIncome(+e.target.value)}
          className="border p-2 rounded w-full mb-3"
        />
        <label className="block mb-1">Savings Goal (₹)</label>
        <input
          type="number"
          value={goal}
          onChange={(e) => setGoal(+e.target.value)}
          className="border p-2 rounded w-full"
        />
      </div>

      {/* Add Expense */}
      <h2 className="text-xl font-semibold mb-2">➕ Add Expense</h2>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="e.g. Swiggy Lunch"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <input
          type="number"
          value={amt}
          onChange={(e) => setAmt(+e.target.value)}
          className="border p-2 rounded w-28"
        />
        <button onClick={addExpense} className="bg-blue-500 text-white px-4 rounded">
          Add
        </button>
      </div>

      {/* Expense List */}
      <h2 className="text-xl font-semibold mb-2">📜 History</h2>
      {expenses.length === 0 ? (
        <p className="text-gray-600">No expenses yet. Add something 👆</p>
      ) : (
        <table className="w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Date</th>
              <th className="border p-2">Description</th>
              <th className="border p-2">₹</th>
              <th className="border p-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e, i) => (
              <tr key={i}>
                <td className="border p-2">{e.date}</td>
                <td className="border p-2">{e.description}</td>
                <td className="border p-2">{e.amount}</td>
                <td className="border p-2">{e.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Charts */}
      {expenses.length > 0 && (
        <>
          <h2 className="text-xl font-semibold mt-6">📊 Overview</h2>
          <div className="grid grid-cols-2 gap-4">
            <Pie data={pieData} />
            <Bar data={barData} />
          </div>

          {/* Savings */}
          <h2 className="text-xl font-semibold mt-6">💡 Prediction</h2>
          <p className="p-3 bg-yellow-50 border rounded">{calcSavings(income, expenses, goal)}</p>

          {/* Tips */}
          <h2 className="text-xl font-semibold mt-6">🧠 Money Tips</h2>
          <ul className="list-disc pl-6">
            {getMoneyTips(expenses).map((t, idx) => (
              <li key={idx}>{t}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default SmartExpensePlanner;