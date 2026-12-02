# KrishiSahayak — SIH25076: Farmer Query Support & Advisory System

**Smart India Hackathon Problem Code:** `SIH25076`  
**Target Region:** Bhopal & Madhya Pradesh  
**Languages Supported:** English & Hindi (`हिन्दी`)  
**Developer:** Vivek Nema (Solo Full-Stack Implementation & Deployment)

## Overview
KrishiSahayak is a responsive, multi-device web application for farmers and Krishi Vigyan Kendra (KVK) officers in Madhya Pradesh.
- **Separate Portals**: Dedicated **Farmer Login** (5 quick-demo farmer profiles + 5 sample options per registration field) and **Krishi Officer Login** (`KVK-01`..`KVK-05`, Demo PIN: `2026`).
- **Multimodal Farmer Chatbot**: Bilingual English/Hindi text, Web Speech voice input & audio readback, crop leaf photo upload/matching, and 1-click escalation to a KVK officer.
- **Mandi & Farmers Directory**: Manage farmer profiles and view Madhya Pradesh Krishi Upaj Mandi & MSP reference rates.

## Architecture
1. **Frontend (`src/`)**: React 19 + TypeScript + Vite + Tailwind CSS, responsive across mobile, tablet, and desktop.
2. **Backend API (`server.ts`, `server/`)**: Express.js server handling `/api/farmers`, `/api/officers`, `/api/advisory`, `/api/dataset/match`, `/api/knowledge`, and `/api/escalations`.
3. **Persistence (`server/store.ts`)**: JSON-backed storage auto-seeded with 5 MP farmers, 5 KVK officers, and sample escalations, plus browser fallback support.

## Academic Guidance
- **Guided By:** Dr. Swati Pandey (Head of Department, Computer Science and Engineering — Data Science)
- **Faculty Guide:** Professor Anshu Shrivastava
- **Teacher Guardian:** Mrs. Vijayta Raikwar

## Local Run
```bash
npm install
cp .env.example .env   # Add your GEMINI_API_KEY
npm run dev            # Runs Express + Vite at http://localhost:3000
```

## Production Build & GitHub Deployment (Live on Any Device)
```bash
npm run build
npm start              # Runs NODE_ENV=production node server.ts on port 3000 (or process.env.PORT)
```

### Push to GitHub & Deploy Live (Render / Railway)
1. Push this repository to your GitHub account (`main` branch).
2. On **Render.com** (includes `render.yaml` blueprint) or **Railway**:
   - Connect your GitHub repo (`New Web Service` -> select repo).
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Add Environment Variable: `GEMINI_API_KEY` (your API key) and `NODE_ENV=production`.
3. Open the generated `https://...onrender.com` URL on any mobile phone, tablet, or laptop.
