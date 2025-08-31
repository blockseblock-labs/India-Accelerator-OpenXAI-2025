# MY BUDGET TRACKER

A modern budget tracking web app built with **Next.js 14**, **TypeScript**, and **TailwindCSS**. It helps you log income/expenses, categorize spending, and visualize trends with interactive charts. The app also includes optional **AI-powered insights** via the OpenAI API.

---

## ✨ Features

* **Expense & Income Tracking** – Add transactions with amount, date, and category.
* **Budget Categories** – Organize spending and view category-wise breakdowns.
* **Interactive Charts** – Visualize trends using **Recharts**.
* **Date Utilities** – Friendly formatting and filters powered by **date-fns**.
* **AI Insights (Optional)** – Uses the **OpenAI** SDK for smart summaries/tips.
* **Fast & Responsive** – Built on **Next.js 14** with **TailwindCSS**.
* **Type-safe** – **TypeScript** + **ESLint** for reliability.

---

## 🧰 Tech Stack

* **Framework:** Next.js 14
* **Language:** TypeScript
* **Styling:** TailwindCSS, PostCSS, Autoprefixer
* **Charts:** Recharts
* **Date Utils:** date-fns
* **AI:** OpenAI Node SDK

---

## ✅ Requirements

* **Node.js**: v18.17+ (recommended LTS 18 or 20)
* **npm**: v9+

> The app lives in the `nextjs-app/` folder.

---

## 🚀 Quick Start (Local)

### 1) Clone & enter the app

```bash
git clone <your-repo-url>
cd MY\ BUDGET\ TRACKER/nextjs-app
```

### 2) Install dependencies

```bash
npm install
```

### 3) Configure environment

Create a file named **`.env.local`** in `nextjs-app/`:

```env
# Required only if you want AI insights
OPENAI_API_KEY=your_openai_api_key_here
```

### 4) Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5) Production build

```bash
npm run build
npm start
```

---

## 🔧 NPM Scripts

* **`npm run dev`** – Start Next.js in development mode.
* **`npm run build`** – Create an optimized production build.
* **`npm start`** – Run the production server.
* **`npm run lint`** – Run ESLint.

---

## 🧠 How It Works

1. **Transactions**: You add income/expense entries (amount, date, category, notes). The UI stores and renders these in lists and charts.
2. **Categorization**: Data is grouped by category and time period (e.g., this month) using **date-fns** utilities.
3. **Visualization**: **Recharts** renders bar/line/pie charts to show totals, trends, and category shares.
4. **AI Insights (optional)**: If `OPENAI_API_KEY` is set, selected summaries/prompts are sent to the OpenAI API (via the `openai` SDK) to generate suggestions like spending highlights or savings ideas.
5. **Next.js App**: Pages/components are rendered by Next.js 14 with TypeScript and styled by TailwindCSS for a responsive experience.

> **Note:** Exact file/component names may differ depending on your current app structure, but the flow above reflects how this template is designed to operate.

---

## 📁 Project Structure (high level)

```
MY BUDGET TRACKER/
└─ nextjs-app/
   ├─ app/ or pages/           # Route handlers / page entries (depending on setup)
   ├─ components/              # Reusable UI components
   ├─ public/                  # Static assets
   ├─ styles/ or globals.css   # Global styles (Tailwind)
   ├─ package.json             # Dependencies & scripts
   └─ ...                      # .next/ build cache, configs, etc.
```

---

## 🔐 Environment Variables

| Variable         | Required | Description                               |
| ---------------- | -------- | ----------------------------------------- |
| `OPENAI_API_KEY` | No       | Enables AI features via OpenAI (optional) |

Store secrets in **`.env.local`** (not committed to git).

---

## 🧪 Linting & Quality

* ESLint config via `eslint-config-next`.
* TypeScript types (`.ts` / `.tsx`).

Run:

```bash
npm run lint
```

---

## 🛡️ License

This project is open-source under the **MIT License**.

---

## 🙋 FAQ

**Do I need an OpenAI key?**

> Only if you want AI-generated insights. Otherwise, leave `OPENAI_API_KEY` unset.

**Which Node version is supported?**

> Node 18.17+ (Next.js 14 requirement). LTS 18/20 recommended.

**Where do I start editing?**

> Explore `app/` or `pages/` and `components/` inside `nextjs-app/` to customize views and logic.
