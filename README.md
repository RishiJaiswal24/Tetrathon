# Inivest — FinTech AI Prototype

An educational fintech prototype built with **Next.js 15 (App Router)**, **TailwindCSS**, **Framer Motion**, **Recharts**, and the **Gemini API**. It combines two AI-driven modules:

1. **Credit Likelihood Scoring** — form-based synthetic financial behaviour data → Gemini-generated credit score, category, top factors, improvement path, and plain-English summary.
2. **Micro Investment Advisor** — conversational (chat-style) 6-question risk questionnaire → Gemini-generated risk profile with a category-only recommended allocation and simulated growth projections.

> ⚠️ This is **not** a real banking or investment product. All data is synthetic, and no real financial advice is provided.

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Gemini API key

Copy `.env.example` to `.env.local` and add your key (get one free at https://aistudio.google.com/app/apikey):

```bash
cp .env.example .env.local
```

```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the dev server

```bash
npm run dev
```

Visit http://localhost:3000

---

## Folder Structure

```
app/
  page.js                        # Landing page
  layout.js                      # Root layout (theme provider, floating chatbot)
  globals.css                    # Design tokens (light/dark theme)
  dashboard/
    layout.js                    # Sidebar + topbar shell
    page.js                      # Dashboard overview
    credit-assessment/page.js    # Module 1
    investment-advisor/page.js   # Module 2
    sample-users/page.js         # Sample user gallery
    user/[id]/page.js            # Individual synthetic user dashboard
    reports/page.js              # PDF export
  api/
    credit-score/route.js        # POST — Gemini credit analysis
    risk-profile/route.js        # POST — Gemini risk analysis
    investment/route.js          # POST — deterministic SIP growth math
    chat/route.js                # POST — Gemini chat assistant

components/
  ui/          # Hand-rolled shadcn-style primitives (Button, Card, Select, etc.)
  landing/     # Hero, Features, HowItWorks, Footer/CTA
  layout/      # Sidebar, Topbar, ThemeToggle
  credit/      # CreditForm, GaugeMeter, CreditScoreCard, InsightCards
  investment/  # ChatQuestionnaire, RiskResultCard, GrowthProjection, Disclaimer
  users/       # SampleUsersTable, UserDashboard
  reports/     # ReportExport (PDF)
  chat/        # FloatingChatbot

lib/
  gemini.js      # Gemini client wrapper (JSON mode + chat mode + error handling)
  prompts.js     # All Gemini system/user prompt templates
  utils.js       # cn(), formatCurrency, SIP growth math, score/risk helpers
  pdfReport.js   # jsPDF report generator

services/        # Client-side fetch wrappers for each API route
hooks/            # useAssessmentStore — localStorage-backed session state
data/             # 10 synthetic sample users
```

---

## API Routes

| Route                  | Method | Purpose                                      |
|-------------------------|--------|-----------------------------------------------|
| `/api/credit-score`     | POST   | Sends form data to Gemini, returns credit JSON |
| `/api/risk-profile`     | POST   | Sends questionnaire answers to Gemini, returns risk JSON |
| `/api/investment`       | POST   | Deterministic monthly-compounding SIP growth calculation |
| `/api/chat`              | POST   | Gemini-powered floating chatbot |

All Gemini responses are validated and normalized server-side (score clamped 0-100, allocation percentages normalized to 100, banned-term filtering to prevent individual stock recommendations) before being returned to the client.

---

## Notes

- **No authentication** — session state (credit result, risk result) is kept in `localStorage` via `useAssessmentStore`, scoped to the browser only.
- **Dark mode** is the default theme; toggle via the sun/moon icon.
- **PDF export** requires at least one completed assessment (credit or risk).
- If `GEMINI_API_KEY` is missing or invalid, API routes return a clear `503` error message that surfaces in the UI instead of crashing.
