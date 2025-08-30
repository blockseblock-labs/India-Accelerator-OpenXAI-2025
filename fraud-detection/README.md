🛡️ FraudShield – AI-Powered Fraud Detection System

FraudShield is a real-time fraud detection platform that studies transaction patterns and flags suspicious activity. Built for banks, e-commerce, and payment apps, it combines a modern neon-glass UI with AI-powered LLaMA classification.

⚡ Tagline: See risk. Get reasons. Stop losses.

⸻

🚀 Features
	•	⚡ Real-Time Fraud Detection: Instantly classify transactions as Fraud or Normal.
	•	📈 Live Transaction Feed: Monitor recent transactions with AI reasoning.
	•	📂 CSV Upload: Bulk import transactions for instant analysis.
	•	🧪 Simulate Transactions: Generate demo transactions for testing.
	•	📊 Analytics Dashboard: Fraud trends, top merchants, KPIs, mini sparklines.
	•	🎨 Modern UI: Neon gradients + glassmorphism + smooth animations.
	•	🤖 LLaMA-Powered AI: Ollama LLaMA models provide intelligent classification and reasoning.

⸻

📁 Project Structure

fraud-detection/
├── app/
│   ├── api/
│   │   ├── transactions/          # CRUD endpoints for transactions
│   │   ├── transactions/generate/ # Simulate transaction
│   │   ├── stats/                 # KPIs endpoint
│   │   └── analytics/             # Chart data endpoint
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── TransactionsTable.tsx
│   │   ├── FraudChart.tsx
│   │   ├── AlertsPanel.tsx
│   │   └── (other UI components)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── db.ts       # In-memory transaction storage
│   └── llama.ts    # Ollama LLaMA classification helper
├── .env.local      # Environment variables
├── package.json
├── tsconfig.json
└── README.md


⸻

🖥️ Installation

1️⃣ Clone & Install Dependencies

git clone <your-repo-url>
cd fraud-detection
npm install

2️⃣ Install Ollama & Pull LLaMA Model

brew install ollama       # macOS
ollama serve
ollama pull llama3.1      # Or llama3/llama2/mistral

3️⃣ Add Environment Variables

Create .env.local:

OLLAMA_MODEL=llama3.1
OLLAMA_URL=http://localhost:11434

4️⃣ Run Development Server

npm run dev

Open http://localhost:3000

⸻

💡 Usage
	•	🧪 Simulate Transaction: Click “+ Simulate Txn” on the landing or transactions page.
	•	📂 Upload CSV: Import transaction datasets for AI classification.
	•	📊 Analytics Dashboard: Navigate to /analytics to see fraud trends and merchant risk.
	•	📈 Live KPIs: Fraud probability and active alerts update every 3–5 seconds.

⸻

🛠️ Technologies
	•	Frontend: Next.js, TypeScript, Tailwind CSS, Recharts, Framer Motion
	•	Backend: Next.js API Routes
	•	AI: Ollama LLaMA models for fraud classification
	•	UI Style: Neon gradients + glassmorphism + animations
	•	In-memory DB: Quick hackathon setup for recent transactions

⸻

🎯 Hackathon Advantages

Metric	Why FraudShield Excels
Innovation	Real-time AI fraud detection with reasoning and live feed
Technical Quality	Full-stack, polling, CSV import, charts, responsive
User Experience	Intuitive navigation, clear KPIs, engaging neon-glass UI
Impact	Prevents financial fraud in real-world scenarios
User Adoption	Easy to test, simulate, and monitor transactions
Decentralized Vision	Open-source, API-based, aligns with OpenXAI principles


⸻

📸 Screenshots / Demo

(Insert dashboard, transactions table, alerts panel, charts here to impress judges.)

⸻

⚡ Tips for Hackathon Presentation
	•	Highlight LLaMA AI classification in action.
	•	Demonstrate real-time fraud detection via simulated transactions.
	•	Show CSV import for bulk data testing.
	•	Focus on impact metrics: fraud %, alerts, top merchants.
	•	Emphasize UI design: neon-glass cards + smooth animations.



