# Agrify — Farm Profit & Portfolio Analytics Dashboard

Agrify is a web dashboard that helps farmers, agribusiness teams, and students explore how **crops, weather, input costs, and market prices** affect farm profits across a large agricultural portfolio.

Instead of reading rows in a giant spreadsheet, Agrify lets you filter data visually, test "what-if" scenarios with sliders, spot cost spikes early, and save new farm records securely to the cloud using Firebase.

---

## Table of Contents

1. [What Does This App Do?](#what-does-this-app-do)
2. [Key Features](#key-features)
3. [How the Math Works (Easy Guide)](#how-the-math-works-easy-guide)
4. [Tech Stack (What Each Tool Does)](#tech-stack-what-each-tool-does)
5. [Project Folder Structure](#project-folder-structure)
6. [How to Run the Project Locally](#how-to-run-the-project-locally)
7. [Firebase Setup & User Roles](#firebase-setup--user-roles)
8. [Adding & Importing Farm Data (CSV Format)](#adding--importing-farm-data-csv-format)
9. [Common Problems & Quick Fixes](#common-problems--quick-fixes)
10. [Ideas to Learn & Extend](#ideas-to-learn--extend)

---

## What Does This App Do?

Imagine you manage **10,000 farms** growing 6 crops (*Wheat, Rice, Maize, Cotton, Potato, and Sugarcane*) across 5 regions of India (*North, South, East, West, Central*) and 3 growing seasons (*Kharif, Rabi, Zaid*).

You might ask simple questions like:
- *"Which crop gives the highest return on investment (ROI)?"*
- *"What happens to our profit if fertilizer prices jump by 15%?"*
- *"How many tonnes per acre (`t/ac`) are farms in the South producing?"*
- *"If our Net Profit margin drops below 60%, can the dashboard warn me?"*

Agrify answers all of these questions **instantly in your browser**.

---

## Key Features

### 1. Overview Tab
- **5 Core KPI Cards** in one clean row:
  - **Net Profit** *(hero green card)* — total money left after paying all costs.
  - **Total Revenue** — total income from selling harvested crops.
  - **Total Cost** — total spent on seeds, fertilizer, pesticide, labor, and irrigation.
  - **ROI (Return on Investment)** — how efficiently every ₹1 spent earns profit.
  - **Avg Productivity (`t/ac`)** — average crop yield per acre.
- **Quiet Portfolio Summary Strip** above the cards showing secondary scale stats (`farms`, `acres`, `production`, `margin %`, and `cost per ton`).
- **12-Month Trend Sparklines** inside each KPI card:
  - Hover over any sparkline to see the exact month and value (e.g., `Aug 2026 · ₹82.4 Cr`).
  - Green means favorable movement, red means unfavorable (cost metrics are inverted so rising costs turn red), and gray means flat/neutral.
  - Includes a loading shimmer and a `"Not enough history"` dashed placeholder when fewer than 3 months of data exist.
  - *Note: Because Firestore currently stores one portfolio snapshot instead of monthly history logs, the 12-month curves are derived seasonally from your active filtered portfolio metrics.*
- **4 Interactive Charts** (click the expand icon to enlarge any chart):
  - Revenue vs Cost vs Profit by Crop
  - Cost Breakdown Donut
  - Profit & Productivity by Season (dual-axis chart in `₹ Cr` and `t/ac`)
  - ROI Heatmap by Crop & Region

### 2. Alert Threshold Settings Modal (Gear Icon in Top Bar)
- Set custom warning limits for:
  - **Net Profit Margin Drop** (max point drop vs. baseline or last month, plus a minimum margin floor `%`)
  - **Excessive Cost Spike** (max `%` increase vs. baseline or last month)
- Includes a **live status preview** before saving.
- Settings are saved locally per signed-in user in `localStorage`.
- When a rule is breached, a dot appears on the gear icon, a compact banner appears on Overview, and the affected card is highlighted.

### 3. Costs Tab
- **Waterfall chart** bridging Gross Revenue → Input Costs → Net Profit.
- **Cost per Acre (`₹/ac`) by Crop** stacked bar chart across all 5 cost categories.
- **Profit Distribution Box Plot** comparing Small, Medium, and Large farmers.

### 4. Geography & Season Tab
- Regional performance cards showing active farms, cultivated area (`ac`), profit, margin, and ROI.
- **Region × Season Matrix** with average yield in `t/ac`.

### 5. Scenarios Tab
- Save slider configurations into **Base**, **Scenario A**, and **Scenario B** slots.
- Built-in presets: *Drought*, *Price Crash*, *Input Inflation*, and *Best Case*.
- Side-by-side comparison matrix and sensitivity (tornado) chart.

### 6. Insights Tab
- Automatically generated cards grouped into *Profit, Cost, Risk,* and *Opportunity*.
- **Break-even table** showing the minimum crop price (`₹/t`) and yield (`t/ac`) needed to cover costs.

### 7. Data Tab & Cloud Persistence
- Searchable, sortable, paginated **20-column data table** (`Area (ac)`, `Yield (t/ac)`, weather, costs, and profit).
- **Add Farm Record modal** with live validation (no empty fields, no negative numbers) and real-time profit/ROI/yield preview.
- **CSV Upload modal** for bulk importing validated farm records straight into Firestore (accepts both `Area (acres)` and legacy `Area (ha)`).
- **Download CSV** button in the top bar exports the currently filtered data in acres (`ac`) and `t/ac`.
- **Client-side caching**: Farms are fetched once from Firestore and cached in `localStorage` for 15 minutes so moving sliders is instant and saves database reads.

### 8. Authentication, Roles & Dark Mode
- **Firebase Authentication**: Google Sign-In and Email/Password login.
- **Role-Based Access Control (RBAC)**:
  - **Viewer**: Read-only access to all charts, filters, scenarios, alert settings, and CSV export.
  - **Editor**: Everything a Viewer can do, plus seeding, adding farm records, uploading CSVs, and deleting rows.
- **Light & Dark Mode** toggle in the top bar (remembered automatically).

---

## How the Math Works (Easy Guide)

All financial numbers in the app come from straightforward formulas:

| Metric | Formula | Simple Meaning |
| --- | --- | --- |
| **Acres (`ac`)** | `hectares × 2.47105` | Converts metric hectares into acres |
| **Yield / Productivity (`t/ac`)** | `Production (t) ÷ Area (ac)` | Tonnes of crop harvested per acre |
| **Revenue (`₹`)** | `Production (t) × Price (₹/t)` | Total money earned from selling the crop |
| **Total Cost (`₹`)** | `Seed + Fertilizer + Pesticide + Labor + Irrigation` | Total money spent growing the crop |
| **Net Profit (`₹`)** | `Revenue − Total Cost` | Money kept (negative = loss) |
| **Profit Margin (`%`)** | `(Net Profit ÷ Revenue) × 100` | Percentage of each rupee earned that becomes profit |
| **ROI (`%`)** | `(Net Profit ÷ Total Cost) × 100` | Return earned compared to money invested |
| **Cost per Acre (`₹/ac`)** | `Total Cost ÷ Area (ac)` | Average cost to farm one acre |
| **Cost per Ton (`₹/t`)** | `Total Cost ÷ Production (t)` | Average cost to produce one tonne |
| **Break-even Yield (`t/ac`)** | `Total Cost ÷ Area (ac) ÷ Price (₹/t)` | Minimum yield per acre needed to avoid losing money |

### Worked Example
Suppose a Wheat farm has:
- Area: `10 acres` (`≈ 4.05 hectares`)
- Production: `20 tonnes`
- Price: `₹22,500 / tonne`
- Total Cost: `₹1,20,000`

Then:
- **Yield**: `20 ÷ 10 = 2.0 t/ac`
- **Revenue**: `20 × 22,500 = ₹4,50,000`
- **Net Profit**: `₹4,50,000 − ₹1,20,000 = ₹3,30,000`
- **Profit Margin**: `(3,30,000 ÷ 4,50,000) × 100 = 73.3%`
- **ROI**: `(3,30,000 ÷ 1,20,000) × 100 = 275%`

> **Good to know:** Inside Firestore, `area` and `yieldPerHa` are stored in canonical **hectares** (`ha`) so existing records and security rules stay valid. The dashboard automatically converts them to **acres** (`ac` / `t/ac` / `₹/ac`) whenever displayed, charted, previewed, or exported!

---

## Tech Stack (What Each Tool Does)

- **React 19** — Builds the interactive user interface using reusable pieces called *components*.
- **TypeScript** — JavaScript with type checking, helping catch mistakes before you even run the app.
- **Vite** — Fast development server and bundler that compiles your code for production.
- **Tailwind CSS (v4)** — Utility-first CSS framework for clean spacing, responsive grids, and dark mode styling.
- **Lucide React** — Crisp, lightweight icon library.
- **Firebase Authentication** — Handles secure user sign-in with Google and Email/Password.
- **Cloud Firestore** — Cloud NoSQL database that stores farm records, user roles, and seed metadata.
- **ESLint (`@firebase/eslint-plugin-security-rules`)** — Lints Firestore security rules for common vulnerabilities.

---

## Project Folder Structure

```text
├── README.md                  # You are reading this guide!
├── .env.example               # Template for environment variables (no real secrets)
├── index.html                 # Main HTML page & font imports
├── package.json               # Project dependencies & scripts (dev, build, lint)
├── vite.config.ts             # Vite build configuration
├── tsconfig.json              # TypeScript configuration
├── eslint.config.mjs          # ESLint config for Firestore security rules
├── firebase-blueprint.json    # Schema blueprint for Firestore collections
├── firestore.rules            # Cloud Firestore security & role rules
├── security_spec.md           # Security invariants & test payloads
└── src/
    ├── main.tsx               # App entry point (wrapped in ErrorBoundary)
    ├── App.tsx                # Main layout, auth state, filters, modals & state wiring
    ├── index.css              # Tailwind theme tokens, dark mode & shimmer animations
    ├── types.ts               # Shared TypeScript types
    ├── data/
    │   ├── portfolioData.ts   # Base cohorts, aggregation math, formatters & ha/acre helpers
    │   └── monthlyTrends.ts   # 12-month sparkline series builder & MoM delta logic
    ├── lib/
    │   ├── firebase.ts        # Firebase initialization & structured error helper
    │   ├── farmService.ts     # Firestore reads/writes, 15-min caching & user profile sync
    │   ├── farmValidation.ts  # Input checks, derived calculations & CSV parser
    │   └── alertThresholds.ts # Alert threshold defaults, localStorage & evaluation logic
    └── components/
        ├── Sidebar.tsx            # Left navigation tabs, filters & what-if sliders
        ├── TopBar.tsx             # Header, scenario dropdown, CSV export, theme & settings
        ├── OverviewPanel.tsx      # 5 core KPI cards, context strip, alerts & 4 charts
        ├── KpiSparkline.tsx       # Smooth SVG sparkline with hover tooltip & states
        ├── OverviewCharts.tsx     # Grouped bar, donut, seasonal dual-line & ROI heatmap
        ├── CostsPanel.tsx         # Costs tab layout
        ├── CostCharts.tsx         # Waterfall, Cost/Acre stacked bar & Box plot
        ├── GeographyPanel.tsx     # Region cards & Region × Season matrix
        ├── ScenariosPanel.tsx     # Scenario slot comparison & tornado chart
        ├── ScenarioCharts.tsx     # Scenario comparison visuals
        ├── InsightsPanel.tsx      # Auto-insights cards & break-even yield table
        ├── DataPanel.tsx          # Searchable, sortable 20-column farm data table
        ├── AddFarmModal.tsx       # Form to add validated farm records (in acres)
        ├── CsvUploadModal.tsx     # Bulk CSV uploader with row-level error preview
        ├── AlertSettingsModal.tsx # Custom margin drop & cost spike threshold modal
        ├── RoleManagementModal.tsx# Admin UI for switching users between Viewer/Editor
        ├── ChartExpandModal.tsx   # Full-size modal view for Overview charts
        ├── AuthScreen.tsx         # Sign-in / Sign-up screen (Google & Email/Password)
        ├── LoadingSkeleton.tsx    # Shimmer loading placeholders
        ├── Tooltip.tsx            # Floating chart hover tooltip
        └── ErrorBoundary.tsx      # Friendly crash/error fallback UI
```

---

## How to Run the Project Locally

### Prerequisites
Make sure you have **Node.js (v18+)** and **npm** installed. Check by running:
```bash
node -v
npm -v
```

### Step 1: Install dependencies
```bash
npm install
```

### Step 2: Set up environment variables
Copy `.env.example` to a new file named `.env` and fill in your Firebase web app values:
```bash
cp .env.example .env
```
Example `.env` variables:
```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
VITE_FIREBASE_DATABASE_ID="your-firestore-database-id"
```
> **Never commit `.env` or real API secrets to GitHub!** `.gitignore` keeps local `.env` files out of version control.

### Step 3: Start the development server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### Step 4: Check types, security rules, and production build
```bash
npm run lint                 # TypeScript type-check (tsc --noEmit)
npx eslint firestore.rules   # Check Firestore security rules
npm run build                # Build production bundle into dist/
```

---

## Firebase Setup & User Roles

Agrify uses three Firestore collections:
1. **`/farms/{farmId}`** — Portfolio farm/cohort records with validated numeric ranges and derived metrics.
2. **`/users/{userId}`** — Each user's profile (`displayName`, `email`, and `role`: `'viewer'` or `'editor'`).
3. **`/meta/{metaId}`** — Tracks whether initial seeding already ran (`meta/seed`) so sample data is never duplicated.

### Security Rules Summary (`firestore.rules`)
- Unauthenticated users **cannot read or write** any document.
- New users are assigned the **`viewer`** role by default and **cannot promote themselves** to `editor`.
- Only **verified `editor` accounts** can create, import, update, or delete records in `/farms` and `/meta`.
- User email addresses in `/users/{userId}` are private—only the owner or the configured bootstrap admin can read them.
- All IDs, string lengths, number bounds, and server timestamps (`request.time`) are validated server-side.

> **Always review `firestore.rules`** before sharing a production app broadly, and check that Email/Password and Google Sign-In are enabled in your Firebase Console if you configure a brand-new Firebase project.

---

## Adding & Importing Farm Data (CSV Format)

Editors can click **Data → Upload CSV** to import many farm records at once. You can also download a ready-to-use sample right inside the upload modal!

### Sample CSV (Using Acres)
```csv
Farm ID,Crop,Season,Region,District,Farmer Type,Soil Type,Area (acres),Rainfall (mm),Temp (C),Production (t),Price (INR/t),Seed (INR),Fertilizer (INR),Pesticide (INR),Labor (INR),Irrigation (INR)
CSV-101,Wheat,Rabi,North,Ludhiana,Large,Loamy,20.3,720,21,42.6,22500,26000,45000,19000,36000,18000
CSV-102,Rice,Kharif,East,Bardhaman,Small,Silt,10.1,1680,29,21.5,24000,16000,28000,12000,22000,10000
```

### Validation Rules
- **Allowed Crops**: `Wheat`, `Rice`, `Maize`, `Cotton`, `Potato`, `Sugarcane`
- **Allowed Seasons**: `Kharif`, `Rabi`, `Zaid`
- **Allowed Regions**: `North`, `South`, `East`, `West`, `Central`
- **Allowed Farmer Types**: `Small`, `Medium`, `Large`
- **Allowed Soil Types**: `Clay`, `Loamy`, `Sandy`, `Silt`
- **Numbers**: No blanks and no negative values (temperature allows `-20°C` to `65°C`).
- **Backwards Compatibility**: The CSV importer automatically accepts both `Area (acres)` / `Area (ac)` **and** legacy `Area (ha)` files.

---

## Common Problems & Quick Fixes

- **"Missing or insufficient permissions" in Firestore**
  - Make sure you are signed in and your email is verified (required for editor writes).
  - Deploy the latest `firestore.rules` to the matching Firestore database ID.
  - Check that `VITE_FIREBASE_DATABASE_ID` matches your Firestore database (especially if using a named database instead of `(default)`).
- **Dashboard looks empty after signing in**
  - If you're signed in as an **Editor**, click **Seed Initial Dataset** on the empty-state screen (or open **Data → Upload CSV**).
  - If you're signed in as a **Viewer**, ask an Editor/Admin to seed data or upgrade your role.
- **CSV rows rejected during import**
  - Check the error preview list in the upload modal—it tells you the exact row number and reason (e.g., invalid crop spelling, empty cell, or negative cost).
- **Stale data after editing externally in Firebase Console**
  - Click the **Refresh** (circular arrow) icon in the top bar to bypass the 15-minute browser cache and fetch fresh data.

---

## Ideas to Learn & Extend

If you're a student using this project to learn full-stack web development, try these mini-challenges:
1. **Unit Toggle (`ac` ↔ `ha`)**: Add a switch in Settings to toggle dynamically between acres and hectares.
2. **Real Monthly History**: Store monthly snapshots in a Firestore `/monthlyMetrics` collection to replace the derived sparkline curves with true historical records.
3. **Export PDF Report**: Add a printable summary report button using `window.print()` and Tailwind `print:` classes.
4. **Weather API Integration**: Connect a real weather forecast API to automatically compare rainfall forecasts against crop thresholds.
5. **Cloud-Synced Alert Settings**: Save each user's custom alert thresholds in Firestore so they sync across devices.

---

Built with React, TypeScript, Tailwind CSS, and Firebase.
