"use client";

import { useEffect, useState, Suspense } from "react";
import Chart from "chart.js/auto";
import { Buffer } from "buffer";
import { getIPFSClient } from "../lib/ipfsClient";

function DashboardContent() {
  const [image, setImage] = useState<File | null>(null);
  const [dietDesc, setDietDesc] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [nutrientTotals, setNutrientTotals] = useState({
    carbs: 0,
    protein: 0,
    fiber: 0,
    calories: 0,
  });
  const [message, setMessage] = useState("");
  const [dietPlan, setDietPlan] = useState("");
  const [recipes, setRecipes] = useState("");
  const userCid = localStorage.getItem("userCid");
  const username = localStorage.getItem("username");

  useEffect(() => {
    if (!userCid) {
      setMessage("Please login first.");
      return;
    }
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const ipfsClient = await getIPFSClient();
      let data = "";
      for await (const chunk of ipfsClient.cat(userCid!)) {
        data += chunk.toString();
      }
      const user = JSON.parse(data);
      setHistory(user.history || []);
      setNutrientTotals(user.nutrients || { carbs: 0, protein: 0, fiber: 0, calories: 0 });
    } catch (err) {
      console.error(err);
      setMessage("Failed to load user data. Check IPFS connection.");
    }
  };

  const saveUserData = async (newHistory: any[], newNutrients: any) => {
    try {
      const ipfsClient = await getIPFSClient();
      let data = "";
      for await (const chunk of ipfsClient.cat(userCid!)) {
        data += chunk.toString();
      }
      const user = JSON.parse(data);
      user.history = newHistory;
      user.nutrients = newNutrients;

      const buffer = Buffer.from(JSON.stringify(user));
      const result = await ipfsClient.add(buffer);
      localStorage.setItem("userCid", result.cid.toString());
      setMessage("Data updated! New CID: " + result.cid.toString());
    } catch (err) {
      console.error(err);
      setMessage("Failed to save data. Check IPFS connection.");
    }
  };

  const handleImageUpload = async () => {
    if (!image) {
      setMessage("Please select an image.");
      return;
    }

    try {
      const ipfsClient = await getIPFSClient();
      const buffer = Buffer.from(await image.arrayBuffer());
      const result = await ipfsClient.add(buffer);
      const imgCid = result.cid.toString();

      // Mock calorie counting
      const nutrients = { calories: 500, carbs: 50, protein: 20, fiber: 5 };

      const newNutrients = {
        calories: nutrientTotals.calories + nutrients.calories,
        carbs: nutrientTotals.carbs + nutrients.carbs,
        protein: nutrientTotals.protein + nutrients.protein,
        fiber: nutrientTotals.fiber + nutrients.fiber,
      };
      const newHistory = [...history, { type: "image_upload", cid: imgCid, nutrients }];

      setNutrientTotals(newNutrients);
      setHistory(newHistory);
      await saveUserData(newHistory, newNutrients);
    } catch (err) {
      console.error(err);
      setMessage("Image upload failed. Check IPFS connection.");
    }
  };

  const handleDietPlan = async () => {
    try {
      const res = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          prompt: `Generate a diet plan table for someone who: ${dietDesc}. Include daily meals with carbs, protein, fiber, calories. Output as Markdown table.`,
          stream: false,
        }),
      });
      const data = await res.json();
      setDietPlan(data.response);

      const newHistory = [...history, { type: "diet_plan", desc: dietDesc, plan: data.response }];
      setHistory(newHistory);
      await saveUserData(newHistory, nutrientTotals);
    } catch (err) {
      console.error(err);
      setMessage("Failed to generate diet plan. Check Ollama server.");
    }
  };

  const handleRecipes = async () => {
    try {
      const res = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          prompt: `Suggest 3 recipes for someone who: ${dietDesc}. Include ingredients, steps, and nutrient breakdown.`,
          stream: false,
        }),
      });
      const data = await res.json();
      setRecipes(data.response);

      const newHistory = [...history, { type: "recipes", desc: dietDesc, recipes: data.response }];
      setHistory(newHistory);
      await saveUserData(newHistory, nutrientTotals);
    } catch (err) {
      console.error(err);
      setMessage("Failed to suggest recipes. Check Ollama server.");
    }
  };

  const renderPieChart = () => {
    const ctx = document.getElementById("pieChart") as HTMLCanvasElement;
    new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["Carbs", "Protein", "Fiber", "Calories"],
        datasets: [
          {
            data: [
              nutrientTotals.carbs,
              nutrientTotals.protein,
              nutrientTotals.fiber,
              nutrientTotals.calories,
            ],
            backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
          },
        ],
      },
    });
  };

  useEffect(() => {
    if (nutrientTotals.calories > 0) {
      renderPieChart();
    }
  }, [nutrientTotals]);

  if (!userCid) {
    return <div>Please login first.</div>;
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-4xl font-bold mb-6">Welcome, {username}!</h1>
      <p className="text-red-500">{message}</p>

      <div className="mb-6">
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg mt-2"
          onClick={handleImageUpload}
        >
          Upload Image to Count Calories
        </button>
      </div>

      <div className="mb-6">
        <textarea
          className="w-full p-2 border rounded"
          placeholder="E.g., no non-veg, low carbs"
          value={dietDesc}
          onChange={(e) => setDietDesc(e.target.value)}
        />
        <button
          className="px-4 py-2 bg-green-600 text-white rounded-lg mt-2"
          onClick={handleDietPlan}
        >
          Get Diet Plan
        </button>
        {dietPlan && <pre className="mt-4">{dietPlan}</pre>}
      </div>

      <div className="mb-6">
        <button
          className="px-4 py-2 bg-purple-600 text-white rounded-lg"
          onClick={handleRecipes}
        >
          Suggest Recipes
        </button>
        {recipes && <pre className="mt-4">{recipes}</pre>}
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-bold">History</h2>
        <ul>
          {history.map((item, i) => (
            <li key={i} className="mt-2">
              {item.type === "image_upload" && (
                <div>
                  Image Upload: <a href={`https://ipfs.io/ipfs/${item.cid}`} target="_blank" rel="noopener noreferrer">View Image</a> -{" "}
                  {JSON.stringify(item.nutrients)}
                </div>
              )}
              {item.type === "diet_plan" && <div>Diet Plan: {item.desc} - <pre>{item.plan}</pre></div>}
              {item.type === "recipes" && <div>Recipes: {item.desc} - <pre>{item.recipes}</pre></div>}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-2xl font-bold">Nutrient Breakdown</h2>
        <canvas id="pieChart" width="300" height="300"></canvas>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}