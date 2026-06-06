# Paytm Merchant Copilot 🤖

> **"ChatGPT for Indian Merchants inside Paytm"**
> 
> AI-powered multilingual business operating system built for Paytm merchants.
> Built for the Paytm Hackathon 2024 · Theme: AI for Small Businesses

---

## The Problem

India has 60M+ small merchants. Most:
- Are not English speakers
- Use handwritten ledgers (Khata)
- Don't understand analytics
- Struggle with GST and inventory
- Already use Paytm QR/Soundbox/POS

## Our Solution

**Paytm Merchant Copilot** — An AI business partner that speaks their language.

```
Merchant speaks Hindi → Sarvam STT → AI Processing → Bulbul TTS → Voice Response
```

---

## Key Features

| Feature | Technology |
|---------|-----------|
| 🎤 Hindi Voice AI | Sarvam Saaras STT + Bulbul TTS |
| 💬 Multilingual Chat | Sarvam LLM + Gemini 2.0 Flash |
| 📄 Invoice OCR | Sarvam Vision AI |
| 📖 Khata Digitization | Sarvam OCR + MongoDB |
| 📊 Revenue Dashboard | React 19 + Recharts |
| 📈 AI Forecasting | Prophet + XGBoost |
| 📦 Inventory Alerts | ML-powered predictions |
| 💰 Loan Eligibility | Scoring algorithm |
| 📋 PDF Reports | Automated weekly reports |

---

## Tech Stack

### Frontend
- React 19, TypeScript, Vite
- TailwindCSS, Shadcn UI, Framer Motion
- Zustand, React Query, Recharts

### Backend
- Node.js, Express, TypeScript
- MongoDB, Mongoose, Redis
- JWT Authentication, Multer

### AI Layer
- **Sarvam AI** — STT (Saaras), TTS (Bulbul), Translation (Mayura), LLM (sarvam-m)
- **Google Gemini 2.0 Flash** — Fallback AI
- **LangChain** — Orchestration

### ML Service
- FastAPI, Prophet, XGBoost
- Pandas, NumPy, Scikit-Learn

---

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB (local or Atlas)
- Redis (local or Cloud)
- pnpm (`npm install -g pnpm`)

### 1. Clone & Install

```bash
git clone <repo>
cd paytm-merchant-copilot

# Install backend
cd apps/backend && npm install

# Install frontend
cd ../frontend && npm install

# Install ML service
cd ../ml-service && pip install -r requirements.txt
```

### 2. Environment Setup

```bash
# Copy example env files
cp .env.example apps/backend/.env
# Edit and add your API keys:
# - SARVAM_API_KEY (from api.sarvam.ai)
# - GEMINI_API_KEY (from makersuite.google.com)
# - MONGODB_URI
# - REDIS_URL
```

### 3. Seed Demo Data

```bash
cd apps/backend
npm run seed
```

This creates:
- Demo merchant: **demo@paytm.com** / **Demo@1234**
- 5,000+ transactions over 6 months
- 12 inventory items with AI stock predictions
- Notifications and Khata entries

### 4. Start Development

```bash
# Terminal 1 — Backend
cd apps/backend && npm run dev

# Terminal 2 — Frontend
cd apps/frontend && npm run dev

# Terminal 3 — ML Service
cd apps/ml-service && uvicorn main:app --reload --port 8000
```

Open: http://localhost:3000

### 5. Docker (Full Stack)

```bash
docker-compose up
```

---

## API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/transactions` | Transaction list |
| GET | `/api/forecast?days=30` | Revenue forecast |
| GET | `/api/inventory` | Inventory with alerts |
| POST | `/api/chat/message` | AI chat |
| POST | `/api/voice/query` | Voice query (audio) |
| POST | `/api/invoice/upload` | Invoice OCR |
| POST | `/api/khata/upload` | Khata OCR |
| GET | `/api/health-score` | Business health |
| GET | `/api/loan/eligibility` | Loan eligibility |
| GET | `/api/reports/weekly` | PDF report |

---

## Demo Flow

1. **Login** → demo@paytm.com / Demo@1234
2. **Dashboard** → See revenue charts, forecasts, health score
3. **Voice Assistant** → Tap mic → Speak Hindi → Hear response
4. **AI Chat** → Ask "Aaj ka collection kitna hua?"
5. **Invoice OCR** → Upload any invoice image
6. **Inventory** → See critical stock alerts
7. **Reports** → Download PDF weekly report

---

## Sarvam AI Integration

| API | Usage |
|-----|-------|
| `speech-to-text` (Saaras v2) | Voice queries in 6+ languages |
| `text-to-speech` (Bulbul v1) | AI responses as audio |
| `translate` (Mayura v1) | Cross-language translation |
| `text-lid` | Language detection |
| `v1/chat/completions` (sarvam-m) | Business AI responses |
| Vision (sarvam-m) | Invoice & Khata OCR |

---

## Project Structure

```
paytm-merchant-copilot/
├── apps/
│   ├── frontend/          # React 19 app
│   ├── backend/           # Node.js API
│   └── ml-service/        # FastAPI ML
├── packages/
│   └── shared-types/      # TypeScript types
├── docker/                # Dockerfiles
└── docker-compose.yml
```

---

## Hackathon Alignment

✅ **Theme 2: AI for Small Businesses** — Direct fit  
✅ **Sarvam AI** — Voice STT/TTS, multilingual LLM, OCR  
✅ **Paytm Ecosystem** — QR/Soundbox/POS transaction data  
✅ **Regional Languages** — Hindi, Tamil, Telugu, Marathi, Bengali  
✅ **Financial Inclusion** — Loan eligibility for underserved merchants  

---

## Team

Built with ❤️ for Bharat's merchants

*"We transformed Paytm from a payment platform into an AI business partner for India's merchants."*
