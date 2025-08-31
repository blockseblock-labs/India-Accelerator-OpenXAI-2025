// app/expenses/page.tsx

'use client';
import { useState } from 'react';

const ExpensesPage = () => {
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  
  const handleAddExpense = async () => {
    const newExpense = { category, amount: parseFloat(amount) };
    await fetch('/api/flashcards', {
      method: 'POST',
      body: JSON.stringify(newExpense),
      headers: { 'Content-Type': 'application/json' },
    });
    setCategory('');
    setAmount('');
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      <h1 className="text-4xl font-bold mb-6">Track Your Expenses</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <div className="mb-4">
          <input
            type="text"
            className="border border-gray-300 rounded-lg p-2 w-full mb-4"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="number"
            className="border border-gray-300 rounded-lg p-2 w-full mb-4"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            className="bg-blue-600 text-white px-6 py-2 rounded-lg"
            onClick={handleAddExpense}
          >
            Add Expense
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpensesPage;
