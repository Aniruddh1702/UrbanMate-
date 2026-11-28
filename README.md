# UrbanMate — Campus Habitat OS & AI Companion

<p align="center">
  <a href="https://urbanmate-alpha.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/🚀_Live_Demo-urbanmate--alpha.vercel.app-0070F3?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Node.js-v20-green?style=for-the-badge&logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-Database-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker" alt="Docker" />
  <img src="https://img.shields.io/badge/Tests-118%2F118_Passing-success?style=for-the-badge&logo=vitest" alt="Vitest" />
</p>

> 🌐 **Live Web Application**: [https://urbanmate-alpha.vercel.app](https://urbanmate-alpha.vercel.app) — Explore verified student accommodations, campus daily provisions, transit intelligence, and the AI Buddy live in production.

**UrbanMate** is a full-stack, production-grade campus relocation and student living platform engineered for college students navigating unfamiliar university habitats. Built specifically around the **Christ University Central Campus (SG Palya, Bangalore)** ecosystem, UrbanMate unifies zero-brokerage accommodation discovery, verified daily student services, multi-mode transit fare intelligence, and an intelligent **voice-enabled AI Buddy**.

---

## 🌟 Key Platform Capabilities

### 1. 🤖 UrbanMate AI Buddy (ChatGPT-Grade Student Assistant)
- **Multi-Model LLM Routing**: Native adapters for **Google Gemini 2.0 Flash**, **Groq (Llama 3.3 70B)**, and **OpenAI (GPT-4o)** with token-by-token streaming via Server-Sent Events (`POST /api/v1/ai/chat/stream`).
- **Full Voice Interaction Suite**:
  - **Speech-to-Text (STT)** with real-time audio visualization.
  - **Text-to-Speech (TTS)** with natural Indian English cadence.
  - **Hands-Free Continuous Conversation Mode** for voice-first interactions.
- **Controlled Tool Calling**: Intelligently triggers backend operations with action confirmation safety protocols:
  - `searchAccommodationListings` (budget, occupancy, amenities)
  - `findNearbyServices` (laundry, meals, water cans, cleaning, xerox)
  - `getTransportGuidance` (fare comparison across modes)
  - `getCampusLocations` (Central Block clinic, Knowledge Centre, gates)
  - `navigateToPage` (in-app routing)
- **Deep Campus Knowledge**: Grounded advice covering the 85% attendance rule, CIA marks strategy, campus dress code, club onboarding (SWO, CSA, CAPS), making friends, and SG Palya food secrets.

### 2. 🏡 Curated Student Stays & Verified Residences
- **Real-Time Budget Slider**: Smooth budget pointer (`₹5,000` to `₹30,000/mo`) with reactive listing counter.
- **Categorical Filters**: Boys, Girls, and Co-Living properties.
- **Amenity Filters**: High-speed WiFi, Air Conditioning, Mess Food, Attached Baths, Biometric Security, and Power Backup.
- **Side-by-Side Comparison**: Multi-property modal comparing security deposits, gate walk times, lock-in periods, and amenities.

### 3. 🍱 Daily Student Provisions (24 Verified Vendors)
- **6 Essential Student Categories**:
  - **Meal Passes & Mess**: Hygienic North & South Indian tiffin delivery subscriptions.
  - **Eco Laundry**: 24-hour wash & steam press valet with doorstep hostel pickup.
  - **Aqua Supply**: ISI-certified 20L drinking water cans delivered to room doors.
  - **Room Cleaning**: Deep sanitation and hostel room housekeeping.
  - **Campus Apothecary**: 24/7 pharmacies, first-aid, and prescription medicine delivery.
  - **Academic Prints**: Spiral thesis binding and fast project printouts.
- **Drawer View**: Expandable provision drawer with contact numbers and student discount badges.

### 4. 🚖 Multi-Mode Transit & Fare Comparison
- **Dynamic Commute Routes**: From SG Palya PGs to Christ University gates, Koramangala, Indiranagar, Majestic Railway Station, and Kempegowda Airport (BLR).
- **Fare Matrix**: Live cost and time comparison across:
  - **Walking (via Gate 2)** (Free • 5–8 mins)
  - **BMTC Student Bus** (Free with Student Pass / ₹5–₹27)
  - **Namma Metro** (Purple/Green lines)
  - **Rapido Bike Taxi** (Fastest through Bangalore bottleneck traffic)
  - **Meter Auto** (Govt rate card)
  - **Ola Auto & Mini Cab**
- **Savings Indicator**: Highlights exact rupees saved by choosing public transit or bike taxis over private cabs.

---

## 🏗️ Architecture & Monorepo Structure

UrbanMate is architected as a clean npm monorepo with strict workspace separation:

```text
UrbanMate/
├── client/                     # Next.js 14 App Router (React 18, TailwindCSS v4)
│   ├── src/
│   │   ├── app/                # Route handlers (/dashboard, /login)
│   │   ├── components/         # AI Buddy, Accommodations, Transit, Services
│   │   └── lib/                # API client with SSE stream support
│   └── Dockerfile              # Production multi-stage client build
│
├── server/                     # Node.js + Express REST API (TypeScript)
│   ├── src/
│   │   ├── controllers/        # REST endpoints & SSE streaming handlers
│   │   ├── services/           # Accommodation, transit, services, AI Buddy
│   │   │   └── ai/             # Gemini adapter, tool registry, conversation memory
│   │   ├── models/             # Mongoose schemas (MongoDB Atlas)
│   │   ├── middleware/         # Argon2 auth, JWT verify, rate limiter, error handling
│   │   └── utils/              # Pino logger, token management
│   ├── tests/                  # 118 Unit, Integration & E2E Vitest suites
│   └── Dockerfile              # Production multi-stage server build
│
├── packages/shared/            # Shared contract workspace
│   └── src/                    # Zod schemas, TypeScript DTOs, API envelopes
│
├── docs/                       # OpenAPI 3.0 specs, PRD, architecture & security docs
└── docker-compose.yml          # Container orchestration (port 3000 & 5001)
```

---

## 🚀 Quick Start

### 🌐 Live Production Demo
Experience the full UrbanMate platform immediately on Vercel without local setup:
👉 **[urbanmate-alpha.vercel.app](https://urbanmate-alpha.vercel.app)**

---

### 💻 Local Development Setup

#### 1. Prerequisites
- **Node.js** >= 20.x
- **npm** >= 10.x
- **MongoDB** (Local instance or free MongoDB Atlas URI)
- *(Optional)* **Docker & Docker Compose**

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/Aniruddh1702/UrbanMate-.git
cd UrbanMate-

# Install dependencies across all workspaces
npm install

# Build shared contracts
npm run build:shared
```

### 3. Environment Setup
Copy the environment template and configure your values:
```bash
cp .env.example .env
```
Key configuration parameters:
```env
PORT=5000
HOST_BACKEND_PORT=5001
HOST_FRONTEND_PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/urbanmate_dev
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars_long
REFRESH_TOKEN_SECRET=your_super_secret_refresh_key_at_least_32_chars_long

# Optional: Add free Google Gemini API key for live ChatGPT-like reasoning
GEMINI_API_KEY=AIzaSy...
```

---

## 🏃 Running the Application

### Option A: With Docker Compose (Recommended)
```bash
# Build and run backend and frontend containers
docker compose up --build -d

# Check service health
docker compose ps
```
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5001/api/v1`
- **Health Check**: `http://localhost:5001/api/v1/health`

### Option B: Local Development
```bash
# Terminal 1: Start backend server (hot-reload on port 5001)
npm run dev:server

# Terminal 2: Start Next.js frontend (port 3000)
npm run dev:client
```

---

## 🧪 Testing & Verification

UrbanMate enforces strict test coverage with **118 automated tests** spanning unit, integration, and full end-to-end user journeys:

```bash
# Run the complete server test suite (118/118 passing)
npm run test:server

# Run strict TypeScript typecheck across all workspaces
npm run typecheck

# Build all packages for production
npm run build:all
```

---

## 🛡️ Security & Privacy

- **Argon2id Password Hashing**: State-of-the-art memory-hard password hashing.
- **Stateless Dual-Token Auth**: Short-lived JWT access tokens (15m) paired with cryptographically rotated refresh tokens (7d).
- **Zero API Key Leakage**: LLM API keys are kept strictly on the backend and never exposed to client bundles.
- **Input Sanitization**: All incoming requests validated with runtime Zod schemas.
- **Safety Middleware**: HTTP security headers via Helmet, CORS origin restriction, and IP-based rate limiting.

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.


