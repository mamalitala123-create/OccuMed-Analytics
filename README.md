# OccuMed Analytics

**Advanced Occupational Health Examination Management & Clinical Analytics Platform**

A full-stack, bilingual (**English LTR / Persian RTL** with `Vazirmatn`) occupational health surveillance dashboard designed for occupational medicine clinics, industrial plants, factories, HSE departments, and medical data analysts.

---

## Table of Contents

- [Key Features](#key-features)
- [Architecture & Project Structure](#architecture--project-structure)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Data Import & Supported Fields](#data-import--supported-fields)
- [Clinical Screening Reference Intervals](#clinical-screening-reference-intervals)
- [Privacy, Security & RBAC](#privacy-security--rbac)
- [Reporting & Exports](#reporting--exports)
- [Production Build & Deployment](#production-build--deployment)
- [Medical & Methodological Disclaimer](#medical--methodological-disclaimer)
- [راهنمای سریع فارسی](#راهنمای-سریع-فارسی)

---

## Key Features

### 1. Executive Occupational Health Dashboard
- Real-time workforce KPI summary: unique employees, total examinations, normal results, abnormal screening findings, follow-up percentage, Fit for Work %, Fit with Restrictions %, and specialist referral counts.
- Interactive examination and abnormality trend charts over time.
- Fitness-for-Work distribution chart.
- High-risk departments ranking powered by a transparent weighted screening risk index (0–100).
- Click-to-filter departmental drill-downs and a prioritized triage table linking each flagged indicator to its prevalence, occupational relevance, and suggested follow-up.
- Integrated Data Integrity & Validation summary panel.

### 2. Automated Clinical Analytics Engine (`src/engine/medicalAnalytics.ts`)
- Automatically computes BMI from height and weight when missing (or flags discrepancies with imported BMI values).
- Evaluates records against **configurable clinical reference intervals** (sex-specific where applicable for Hemoglobin, Hematocrit, Creatinine, and HDL).
- Screens blood pressure, fasting blood sugar, lipid profile, CBC, liver enzymes (AST/ALT), kidney function (Creatinine/BUN), audiometry (NIOSH/OSHA threshold criteria), spirometry (FVC, FEV1, FEV1/FVC pattern classification), vision, musculoskeletal exams, ECG, and chest X-ray.
- Detects missing fields, implausible physiological values (e.g. `systolicBP <= diastolicBP`, ages outside 16–85, out-of-bounds FEV1/FVC ratios), and duplicate `Employee ID + Exam Date` records.
- Clearly distinguishes between **Screening Findings**, **Statistical Associations**, and **Confirmed Clinical Records**. Never imputes or fabricates missing clinical values.

### 3. Interactive Recharts Visualizations
Organized into four clinical domains, synchronized dynamically with global filters and supporting per-chart CSV data export:
- **Cardiometabolic**: BMI distribution, Blood Pressure distribution, FBS distribution, Lipid Profile breakdown.
- **Laboratory & Organ Function**: CBC analysis, Liver (AST/ALT) & Kidney (Cr/BUN) function, Top 10 most frequent abnormalities.
- **Sensory & Respiratory**: Audiometry results, Spirometry patterns (Normal, Obstructive, Restrictive, Mixed), abnormality rates by reported occupational exposure.
- **Epidemiology & Trends**: Abnormality prevalence by department, findings by age group, findings by gender, monthly & yearly examination trends.

### 4. Side-by-Side Cohort & Period Comparison
- Compare up to 6 cohorts simultaneously across **Departments**, **Examination Years**, or **Occupational Exposures**.
- Multi-indicator grouped bar chart and tabular comparison matrix (overall abnormality %, hypertension %, audiometry %, spirometry %, metabolic %, mean BMI, mean systolic BP).

### 5. Bilingual Data Import & Manual Entry
- Bulk upload **Excel (`.xlsx`, `.xls`)** and **CSV** files powered by SheetJS (`xlsx`).
- **Automatic column detection** for both **English and Persian** header names (including Persian/Arabic digit normalization).
- Interactive column mapping editor, pre-import validation counts (valid, warnings, invalid, duplicates), inline editing before import, duplicate skipping, and append vs. replace modes.
- Downloadable English and Persian Excel import templates (`OccuMed_Template_EN.xlsx`, `OccuMed_Template_FA.xlsx`).
- Full manual examination entry and record editing form with live BMI auto-calculation.

### 6. Examination Registry & Data Quality Audit
- Searchable, filterable clinical record table with individual **Clinical Dossier** side drawer.
- Full create, inspect, edit, and delete workflow with automatic recalculation of all analytics.
- Dedicated **Data Quality Audit** tab highlighting errors and warnings with jump-to-edit controls.

### 7. AI-Powered 7-Section Analysis (+ Offline Clinical Rule Engine)
Generates a structured report covering:
- **A.** Overall Workforce Health Assessment
- **B.** Key Medical Findings
- **C.** Departmental Risk Analysis
- **D.** Occupational Health Risk Assessment (non-causal)
- **E.** Priority Findings (`Urgent Clinical Review`, `High Priority`, `Moderate Priority`, `Low Priority`)
- **F.** Practical Recommendations (Employee follow-up, Periodic exams, Workplace interventions, Ergonomics, Noise monitoring, Respiratory protection, Health promotion, Preventive programs)
- **G.** Executive Management Summary

Includes a strict **Privacy Authorization Gate** with an inspectable anonymized JSON payload (zero PII). Works both with a server-side AI key (`GEMINI_API_KEY`) and completely offline via a deterministic local clinical rule engine.

### 8. Global Filtering & Bilingual UX
- Filter simultaneously by Company, Department, Job Title, Gender, Age Group, Examination Type, Fitness-for-Work status, Abnormality Category, Date Range, and free-text search.
- Full **English (LTR)** and **Persian (RTL)** interface switching with `Plus Jakarta Sans`, `Vazirmatn`, and `JetBrains Mono` tabular numerals.
- **Light Mode** and **Dark Mode** persisted in browser storage.
- Clearly labeled **DEMO DATA** dataset (`src/engine/demoDataset.ts`) included for immediate exploration, with one-click removal.

---

## Architecture & Project Structure

```text
.
├── server.ts                         # Express backend + Vite middleware + API endpoints
├── index.html                        # HTML entry point & Google Fonts (Plus Jakarta Sans, Vazirmatn, JetBrains Mono)
├── vite.config.ts                    # Vite + React + Tailwind CSS v4 configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies and npm scripts
├── .env.example                      # Environment variable template
├── metadata.json                     # Application metadata
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind CSS v4 theme, RTL/LTR fonts, tabular-nums, print styles
    ├── App.tsx                       # Main app shell, navigation, RBAC, filters, localStorage persistence
    ├── types/
    │   └── occupationalHealth.ts     # Core TypeScript domain models & interfaces
    ├── i18n/
    │   └── translations.ts           # Complete English & Persian UI dictionaries
    ├── engine/
    │   ├── referenceRanges.ts        # Configurable default clinical cutoffs (WHO, ACC/AHA, ADA, NIOSH, ATS/ERS)
    │   ├── medicalAnalytics.ts       # Screening evaluation, stats aggregation, data quality audit, anonymizer, offline synthesizer
    │   ├── dataImporter.ts           # Excel/CSV parsing, bilingual column auto-mapper, validation, template generator
    │   ├── demoDataset.ts            # Deterministic labeled DEMO DATA generator (66 exams across 6 departments, 2024–2026)
    │   └── reportExporter.ts         # PDF (jsPDF), Excel (.xlsx), CSV (UTF-8 BOM), standalone HTML, and source ZIP download
    └── components/
        ├── FilterBar.tsx             # Global multi-dimensional filter bar
        ├── ExecutiveDashboard.tsx    # KPI grid, trends, fitness donut, top abnormalities, high-risk departments
        ├── ClinicalChartsView.tsx    # 4-domain interactive Recharts analytics suite
        ├── ComparisonView.tsx        # Side-by-side department, year, and exposure comparison
        ├── DataImportEntryView.tsx   # Bulk Excel/CSV importer with inline review & manual entry form
        ├── RecordsManagerView.tsx    # Examination registry, dossier drawer & data quality audit tab
        ├── AIAnalysisView.tsx        # Privacy gate, anonymized payload preview & 7-section report viewer
        ├── ReportsExportView.tsx     # Executive/Detailed bilingual report builder & export actions
        └── ClinicalSettingsView.tsx  # Configurable reference intervals, RBAC selector, backup & erasure controls
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide React |
| **Visualization** | Recharts 3 |
| **Spreadsheets & Reports** | SheetJS (`xlsx`), `jsPDF`, `jspdf-autotable`, native print-ready HTML/CSS (`@media print` for Persian RTL PDF) |
| **Backend & Packaging** | Node.js, Express 4, `tsx`, `JSZip`, `dotenv` |
| **AI Integration** | `@google/genai` (server-side only, strictly anonymized aggregates) |
| **Build Tooling** | Vite 8 |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.x` (recommended)
- **npm** `>= 9.x`

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY if you want server-side AI report generation.
# The dashboard and offline clinical rule engine work fully without an API key.

# 4. Start the full-stack development server (Express + Vite on port 3000)
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs `server.ts` with `tsx` (Express API + Vite middleware on port `3000`) |
| `npm run start` | Starts the Express server via `tsx server.ts` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run preview` | Previews the built frontend bundle with Vite |
| `npm run clean` | Removes `dist/` and compiled `server.js` |

---

## Environment Variables

Copy `.env.example` to `.env`. Never commit `.env` with real secrets.

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Optional | Server-side API key used by `POST /api/ai/analyze`. If omitted, the app seamlessly uses its deterministic offline clinical rule engine. |
| `APP_URL` | Optional | Base URL where the application is hosted. |
| `PORT` | Optional | HTTP server port (defaults to `3000`). |
| `NODE_ENV` | Optional | Set to `production` to serve static files from `dist/`. |

---

## API Endpoints

| Method & Path | Description |
| :--- | :--- |
| `GET /api/health` | Returns `{ ok: true, aiConfigured: boolean }` indicating server health and whether server-side AI is configured. |
| `POST /api/ai/analyze` | Generates a structured 7-section occupational health report in English or Persian from **strictly anonymized aggregate statistics**. Requires `{ authorized: true, anonymizedSummary, language }` in the request body; returns `403` without explicit authorization. |
| `GET /api/download-source` | Dynamically creates and streams a clean `.zip` archive (`OccuMed_Analytics_Source.zip`) of the project source files (excluding `node_modules`, `dist`, `.git`, and `.env` secrets). |

---

## Data Import & Supported Fields

All fields except `Employee ID` and `Examination Date` are optional. The importer accepts both English and Persian headers (case-insensitive, with Persian/Arabic numeral conversion).

- **Employee & Job Info**: Employee ID, Full Name, Age, Gender, Job Title, Department, Work Unit, Company, Years of Employment, Occupational Exposure
- **Exam Metadata**: Examination Date, Examination Type (`Periodic`, `Pre-employment`, `Return-to-work`, `Special Surveillance`, `Exit`)
- **Anthropometrics & Vitals**: Height (cm), Weight (kg), BMI *(auto-calculated)*, Systolic BP, Diastolic BP
- **Laboratory Panels**: FBS, CBC (Hemoglobin, Hematocrit, WBC, Platelets), Liver Enzymes (AST, ALT), Kidney Function (Creatinine, BUN), Lipid Profile (Total Cholesterol, LDL, HDL, Triglycerides)
- **Functional & Clinical Screenings**: Audiometry (status + Left/Right dB HL), Spirometry (status, pattern, FVC%, FEV1%, FEV1/FVC%), Vision, Musculoskeletal, ECG, Chest X-Ray
- **Clinical Assessment**: Other Clinical Findings, Final Assessment, Fitness for Work Status

> **Tip:** Download ready-to-use English or Persian `.xlsx` templates directly from the **Import & Entry** page inside the app.

---

## Clinical Screening Reference Intervals

Default intervals can be modified live under **Clinical Settings** and immediately recalculate every metric, chart, and triage table across the app:

| Domain | Default Screening Thresholds |
| :--- | :--- |
| **BMI (kg/m²)** | Underweight `< 18.5` · Normal `18.5–24.9` · Overweight `25.0–29.9` · Obese I `30.0–34.9` · Obese II+ `>= 35.0` |
| **Blood Pressure (mmHg)** | Normal `< 120/80` · Elevated `120–129 / <= 79` · Stage 1 `130–139 / 80–89` · Stage 2 `>= 140/90` · Urgent `>= 180/120` |
| **FBS (mg/dL)** | Normal `<= 99` · Prediabetes `100–125` · Hyperglycemia/Diabetes Range `> 125` · Urgent `>= 250` |
| **CBC (Sex-specific)** | Hb: M `13.5–17.5`, F `12.0–15.5` g/dL · Hct: M `41–53%`, F `36–46%` · WBC `4.0–11.0` · Platelets `150–450` (`×10³/µL`) |
| **Liver (U/L)** | AST `<= 40` · ALT `<= 41` |
| **Kidney (mg/dL)** | Creatinine: M `<= 1.3`, F `<= 1.1` · BUN `<= 20` |
| **Lipids (mg/dL)** | Cholesterol `<= 200` · LDL `<= 130` · HDL: M `>= 40`, F `>= 50` · TG `<= 150` |
| **Audiometry (dB HL)** | Normal `<= 25` · Mild/Moderate `26–40` · High Priority `> 40` |
| **Spirometry** | FVC `>= 80%` pred · FEV1 `>= 80%` pred · FEV1/FVC `>= 70%` |

---

## Privacy, Security & RBAC

- **Local-First Storage**: Imported and manually entered examination records are stored locally in the browser (`localStorage`) — no employee PHI is persisted on the backend server.
- **Role-Based Access Control (RBAC)**:
  - **Occupational Physician**: Full access to employee names, raw IDs, record editing, and deletion.
  - **HSE Manager**: Employee names masked and deterministic anonymized cohort IDs (`EMP-XXXXXX`) enforced across tables and exports.
  - **Medical Data Analyst**: Read-only anonymized statistical access.
- **Zero-PII AI Consent Gate**: External AI analysis strictly requires explicit user opt-in and only transmits aggregated statistical counts/rates — never names, raw IDs, or free-text clinical notes.
- **Backup & Erasure**: Export JSON backups or permanently erase all local examination records with double-confirmation inside **Clinical Settings**.
- **Server-Side Secret Handling**: API keys stay strictly on the Express backend (`process.env.GEMINI_API_KEY`) and are excluded from client bundles and ZIP downloads.

---

## Reporting & Exports

Available from the **Reports & Export** page (and top bar for source ZIP):

- **Excel (`.xlsx`)**: Multi-sheet workbook containing Executive Summary, Abnormal Findings, Department Comparison, Risk Recommendations, and (in Detailed mode) Examination Records.
- **CSV (`.csv`)**: UTF-8 with BOM for clean Persian and English display in Microsoft Excel.
- **PDF (`.pdf`)**: Structured English PDF generated via `jsPDF` + `autoTable`.
- **Print / Save as PDF**: Native browser print layout supporting **Persian RTL (`Vazirmatn`)** and English LTR cleanly.
- **Standalone HTML Report (`.html`)**: Offline self-contained Persian/English report ready to archive or print.
- **Project Source (`.zip`)**: Full clean repository download via `GET /api/download-source`.

Both **Executive Management Report** and **Detailed Occupational Health Report** formats support default Employee ID anonymization.

---

## Production Build & Deployment

```bash
# Build frontend assets into dist/
npm run build

# Run production server (serves dist/ + API routes on port 3000)
NODE_ENV=production npm start
```

Deploy anywhere that supports Node.js (`>= 20`), such as Cloud Run, Railway, Render, Fly.io, or a Docker container running `npm run build && NODE_ENV=production npm start`.

---

## Windows Desktop Installer (Tauri 2 + GitHub Actions)

This repository includes a ready-to-run **Tauri 2** desktop setup (`src-tauri/`) and an automated GitHub Actions workflow (`.github/workflows/build-windows.yml`) that compiles Windows installers on every push to `main` or `master`:

- **Installer formats**: NSIS setup (`.exe`, per-user install with no admin rights required) and Windows Installer (`.msi`).
- **Download from GitHub**:
  1. Push changes to `main` or `master` (or trigger manually via **Actions → Build Windows Installer (Tauri 2) → Run workflow**).
  2. Open the completed workflow run under the **Actions** tab.
  3. Download **`OccuMed-Analytics-Windows-Installers`** from the **Artifacts** section.
- **Automatic Semantic Versioning (SemVer)**: Every push to `main`/`master` automatically runs `scripts/bump-version.mjs auto` to keep `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` in sync based on commit message keywords and diff size:
  - **Major (`X+1.0.0`)**: `BREAKING CHANGE`, `!:`, `major`, or large changes (`>= 12` files / `>= 800` lines).
  - **Minor (`X.Y+1.0`)**: `feat:`, `feature:`, `add`, or medium changes (`>= 4` files / `>= 150` lines).
  - **Patch (`X.Y.Z+1`)**: fixes, styling, docs, small updates.
  - Commits the updated version with `[skip ci]` (preventing build loops), creates tag `vX.Y.Z`, uploads versioned artifacts (`OccuMed-Analytics-vX.Y.Z-Windows`), and publishes the Windows `.exe` / `.msi` installers on **Releases**.
- **Manual version bump (local)**:
  ```bash
  npm run version:bump -- patch   # or: minor | major | auto | check
  ```
- **Local Desktop Build** *(requires Rust + Visual Studio Build Tools on Windows)*:
  ```bash
  npm run tauri:dev     # Run desktop window in development mode
  npm run tauri:build   # Compile release .exe and .msi installers
  ```

> **Note:** All core features — Excel/CSV import, clinical analytics, interactive charts, PDF/Excel/CSV/HTML exports, RBAC, local storage, and the offline clinical rule engine — work 100% locally inside the Tauri 2 desktop app without requiring a backend server.

---

## Medical & Methodological Disclaimer

> Automated calculations, screening classifications, risk indices, and AI-generated narratives are provided **strictly for occupational health surveillance, data analysis, and triage support**. They distinguish screening findings and statistical associations from confirmed clinical diagnoses and **never** establish causation from cross-sectional associations or replace clinical evaluation by a licensed occupational medicine physician.

---

## راهنمای سریع فارسی

**آکیومد آنالیتیکس (OccuMed Analytics)** یک سامانه کامل مدیریت و تحلیل معاینات سلامت شغلی و طب کار با پشتیبانی کامل از **فارسی (راست‌به‌چپ با فونت Vazirmatn)** و **انگلیسی (چپ‌به‌راست)** است.

### امکانات اصلی
- **داشبورد مدیریتی** با شاخص‌های کلیدی (تعداد کارکنان، کل معاینات، یافته‌های غیرطبیعی، درصد پیگیری، تناسب شغلی، ارجاع تخصصی)، روند زمانی و رتبه‌بندی واحدهای پرخطر.
- **بارگذاری اکسل (`.xlsx`, `.xls`) و CSV** با تشخیص خودکار ستون‌های فارسی و انگلیسی، اصلاح پیش از ثبت، تشخیص رکوردهای تکراری و دانلود فایل نمونه.
- **موتور تحلیل بالینی قابل تنظیم** برای BMI، فشار خون، FBS، CBC، آنزیم‌های کبدی، عملکرد کلیه، چربی خون، شنوایی‌سنجی، اسپیرومتری، بینایی، اسکلتی-عضلانی، نوار قلب و رادیوگرافی.
- **نمودارهای تعاملی (Recharts)** و **مقایسه تطبیقی** واحدها، سال‌ها و مواجهه‌های شغلی.
- **تحلیل هوشمند ۷ بخشی** (با دروازه رضایت ارسال آمار کاملاً ناشناس + حالت آفلاین داخلی بدون نیاز به کلید API).
- **گزارش‌گیری و خروجی** در قالب‌های PDF، اکسل چندبرگه (`.xlsx`)، CSV، گزارش مستقل HTML آفلاین و دانلود سورس پروژه (`.zip`).
- **حریم خصوصی و RBAC** با سه نقش پزشک متخصص طب کار، مدیر HSE (ناشناس‌سازی‌شده) و تحلیلگر داده.

### نحوه اجرا روی سیستم شخصی
```bash
npm install
cp .env.example .env   # اختیاری — برای فعال‌سازی گزارش هوشمند سروری
npm run dev            # اجرا در http://localhost:3000
```

### ساخت نسخه نهایی (Production)
```bash
npm run build
NODE_ENV=production npm start
```
