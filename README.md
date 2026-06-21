# NetAegis Junior — Intelligent Child Cyber Safety Ecosystem

<div align="center">

🛡️ **AI-Powered Child Safety** | 🔍 **Real-Time Threat Detection** | 📱 **Multi-Platform Monitoring**

</div>

---

## Overview

NetAegis Junior is a comprehensive child cyber safety platform that uses artificial intelligence to detect online threats like cyberbullying, grooming, phishing, scams, and harassment across messaging platforms in real-time.

### The Three Pillars

| Pillar | Technology | Purpose |
|--------|-----------|---------|
| **Web Dashboard** | React + TypeScript + Tailwind v4 | Parent/Teacher monitoring portal |
| **API Server** | Express.js + MongoDB + OpenAI | AI analysis engine & data backend |
| **Browser Extension** | Chrome Extension MV3 | Real-time message scanning |

---

## Quick Start

### Prerequisites

- **Node.js** v18+
- **MongoDB** running locally (optional — app works with demo data)
- **OpenAI API Key** (optional — mock AI engine used if absent)

### 1. Backend Server

```bash
cd server
cp .env.example .env     # Configure your environment
npm install
npm run dev              # → http://localhost:5000
```

### 2. Frontend Client

```bash
cd client
npm install
npm run dev              # → http://localhost:5173
```

### 3. Chrome Extension

1. Open `chrome://extensions` in Chrome
2. Enable **Developer Mode** (top right)
3. Click **Load unpacked** → select the `extension/` folder
4. The NetAegis Junior Guardian shield icon appears in your toolbar

---

## Features

### 🔍 AI Threat Detection
- Real-time text analysis for cyberbullying, grooming, phishing, scams
- Screenshot analysis using OpenAI Vision
- Voice message analysis
- Risk scoring (0-100) with severity levels
- Intelligent mock engine for demos without API keys

### 📊 Parent Dashboard
- Safety score overview with animated gauges
- Threat trend charts (weekly/monthly)
- Platform breakdown (WhatsApp, Instagram, Discord, etc.)
- Activity timeline with severity indicators
- Alert management (resolve/dismiss)

### 👩‍🏫 Teacher Dashboard
- School-wide safety index
- Anonymous class-level reporting
- AI-generated safety recommendations

### 🤖 AI Safety Chatbot
- GPT-4o-mini powered safety assistant (or offline fallback)
- Quick-suggestion buttons for common topics
- Conversation history

### 📚 Learning Hub
- Interactive safety lessons
- Difficulty-graded quizzes
- Achievement badge system
- Progress tracking

### 🆘 Emergency SOS
- One-tap emergency activation with countdown
- Instant SMS/email to all contacts

### 🔌 Chrome Extension
- 8 platform adapters: WhatsApp, Instagram, Facebook, Discord, Telegram, Gmail, Twitter/X, Google Chat
- Visual threat highlighting in message threads
- Real-time MutationObserver scanning

---

## Architecture

```
Stanley/
├── client/                     # React Frontend (15 pages, 20+ components)
│   ├── src/
│   │   ├── components/         # UI component library
│   │   ├── pages/              # Route pages
│   │   ├── context/            # Auth context
│   │   ├── hooks/              # useAuth, useTheme
│   │   ├── services/           # API client
│   │   └── App.tsx             # Router + layouts
│
├── server/                     # Express.js Backend (9 routes, 7 models)
│   ├── src/
│   │   ├── config/             # Environment, Database
│   │   ├── middleware/         # Auth, Rate Limit, Error, Upload
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # API route modules
│   │   ├── services/           # AI Engine, Risk Engine, Notifications
│   │   └── app.ts              # Server entry
│
└── extension/                  # Chrome Extension MV3
    ├── manifest.json
    ├── background/             # Service worker
    ├── content/                # Detector + Highlighter + 8 platforms
    ├── popup/                  # Extension popup
    ├── options/                # Settings page
    └── dashboard/              # Full dashboard page
```

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Server port |
| `MONGODB_URI` | No | `localhost:27017` | MongoDB connection |
| `JWT_SECRET` | Yes* | dev default | Access token secret |
| `OPENAI_API_KEY` | No | — | Enables AI analysis (mock if absent) |
| `TWILIO_SID` | No | — | SMS notifications |
| `SMTP_HOST` | No | — | Email notifications |

*Change defaults before deploying to production.

## License

MIT
