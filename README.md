Pocket Ledger 💰

A multi-currency expense tracker built with React and Vite. Track spending across multiple sheets (e.g. personal, travel, business), each with its own base currency, category breakdown, and running totals.

Features
Multiple sheets — organize expenses into separate ledgers (e.g. "Personal", "Trip to Japan"), each with its own emoji, name, and base currency
Multi-currency support — log an expense in any currency; it's automatically converted to the sheet's base currency using live exchange rates (with offline/cached fallback)
Category breakdown — a donut chart plus per-category progress bars showing where money is going, across 10 built-in categories (Food, Transport, Shopping, Entertainment, Bills, Health, Travel, Education, Groceries, Other)
Quick stats — total spent, this month's spend, transaction count, and top spending category at a glance
Inline editing — edit or delete any past expense directly from the activity list, with confirm-before-delete
Persistent storage — all sheets and expenses are saved automatically (debounced autosave) plus a manual save button
Responsive UI — works on both desktop and mobile layouts
Tech Stack
React (hooks: useState, useEffect, useRef, useMemo)
Vite — dev server and build tooling
Tailwind CSS v4 — utility-first styling (via @tailwindcss/vite)
Recharts — donut chart for category breakdown
lucide-react — icon set
Currency exchange rates fetched from fawazahmed0/currency-api (free, keyless), with a Cloudflare Pages mirror as fallback
Getting Started
Prerequisites
Node.js (v18 or later recommended)
npm
Installation
bash
git clone <your-repo-url>
cd <project-folder>
npm install
Run the dev server
bash
npm run dev

Then open the local URL Vite prints in your terminal (typically http://localhost:5173).

Build for production
bash
npm run build
Project Structure
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx        # Main expense tracker component
│   ├── App.css
│   ├── index.css      # Tailwind entry point (@import "tailwindcss")
│   └── main.jsx        # App entry point
├── index.html
├── vite.config.js      # Vite config with React + Tailwind plugins
└── package.json
How It Works
Sheets: Each sheet is a self-contained ledger with its own expenses array and base currency. Switching sheets loads that sheet's saved data.
Currency conversion: Every expense stores both its original amount/currency and a computed baseAmount in the sheet's base currency, so totals stay consistent even when you log expenses in different currencies.
Exchange rates: On load, cached rates are shown immediately (if available) while fresh rates are fetched in the background and cached for next time. If both live and cached rates are unavailable, a static fallback rate table is used.
Autosave: Changes are saved automatically ~700ms after you stop editing, with a manual "Save" button for on-demand saves.<img width="1920" height="1080" alt="Screenshot (759)" src="https://github.com/user-attachments/assets/6865796e-8c86-4c5e-8600-04c092e505b3" />
<img width="1920" height="1080" alt="Screenshot (758)" src="https://github.com/user-attachments/assets/88cf725e-6090-4e0a-b281-9b9e684424d5" />
<img width="1920" height="1080" alt="Screenshot (757)" src="https://github.com/user-attachments/assets/ca51a934-7784-4f0f-b505-a9ce5b2d3449" />
