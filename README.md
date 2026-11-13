# UrbanMate — Your Buddy in Every New City

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-v24-green.svg)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas-forestgreen.svg)](https://www.mongodb.com/atlas)
[![License](https://img.shields.io/badge/license-UNLICENSED-red.svg)]()

UrbanMate is a production-grade student relocation and city-companion platform designed for college students moving to unfamiliar cities. It integrates verified accommodation discovery, daily student services, transport guidance, and a controlled AI Buddy.

---

## Architecture Overview

UrbanMate is structured as a decoupled monorepo:

- **`server`**: Standalone Node.js + Express REST API with Mongoose, Pino logging, Helmet security, rate limiting, and Vitest/Supertest suites.
- **`packages/shared`**: Shared TypeScript types, Zod validation schemas, and standardized API response envelopes (`ApiResponseSuccess`, `ApiResponseError`).
- **`client`**: 3D-inspired Next.js frontend (Phase 4).
- **`docs/`**: Production specifications, PRD, Architecture Decision Records, Database schemas, and Security policies.

---

## Quick Start

### 1. Prerequisites
- Node.js >= 20.x
- npm >= 10.x
- MongoDB (local instance or MongoDB Atlas URI)

### 2. Setup
```bash
# Clone and install dependencies across all workspaces
git clone <repo-url>
cd UrbanMate
npm install

# Build shared types and contracts
npm run build:shared
```

### 3. Environment Variables
Copy `.env.example` to `server/.env` and configure your credentials:
```bash
cp .env.example server/.env
```

### 4. Running the Backend
```bash
# Start backend in development mode with hot-reloading
npm run dev:server
```
The server starts at `http://localhost:5000` with the health probe at `http://localhost:5000/api/v1/health`.

### 5. Running Tests & Typechecks
```bash
# Run Vitest and Supertest integration tests
npm run test:server

# Run strict TypeScript checks across all workspaces
npm run typecheck
```

---

## Documentation
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [System Architecture](./docs/ARCHITECTURE.md)
- [ADR 0001: Standalone Express API Decision](./docs/DECISIONS/0001-backend-architecture.md)
- [Database Design & Schemas](./docs/DATABASE.md)
- [Security Architecture](./docs/SECURITY.md)
- [Testing Guidelines](./docs/TESTING.md)

