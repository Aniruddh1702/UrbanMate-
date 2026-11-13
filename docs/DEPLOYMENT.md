# UrbanMate Deployment & Production Operations Guide

> **Tagline:** *"Your buddy in every new city"*  
> **Platform Version:** 1.0.0  
> **Status:** Phase 6 Hardened  

---

## 1. System Architecture & Topology

UrbanMate employs a containerized, decoupled service architecture designed for scalability, zero-downtime rolling deployments, and strict data isolation:

```
┌────────────────────────────────────────────────────────┐
│                   Public Web & Clients                 │
└───────────────────────────┬────────────────────────────┘
                            │
               ┌────────────┴────────────┐
               │                         │
               ▼                         ▼
    ┌─────────────────────┐   ┌─────────────────────┐
    │  Frontend Service   │   │   Backend Service   │
    │  Next.js Standalone │   │   Express 4 + TS    │
    │  Port 3000          │   │   Port 5000         │
    └─────────────────────┘   └──────────┬──────────┘
                                         │
                                         ▼ TLS Encrypted
                              ┌─────────────────────┐
                              │    MongoDB Atlas    │
                              │    Managed M10+     │
                              │  Replica Set + Auth │
                              └─────────────────────┘
```

- **Frontend Container (`urbanmate-frontend`):** Built with Next.js 14 Standalone Output, multi-stage Docker build, non-root system user, and serving the 3D-inspired responsive UI at `http://localhost:3000`.
- **Backend Container (`urbanmate-backend`):** High-throughput Express TypeScript API runtime, Helmet security headers, CORS origin verification, Argon2id password hashing, JWT token rotation, and health probes at `http://localhost:5001/api/v1` (or `http://localhost:5000/api/v1` via `HOST_BACKEND_PORT`).
- **Database (MongoDB Atlas):** Managed cloud database directly integrated over TLS. Local Docker containers do **NOT** run a local MongoDB instance, guaranteeing high availability, geo-distributed backups, and real `2dsphere` geospatial indexing.

---

## 2. Environment Variables & Secret Configuration

UrbanMate strictly separates configuration from code. Secrets must **never** be committed to Git or embedded in Docker images.

| Variable Name | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `development` / `production` | Node environment runtime mode |
| `PORT` | Yes | `5000` | Backend API listen port |
| `API_PREFIX` | Yes | `/api/v1` | URL routing prefix |
| `CORS_ORIGIN` | Yes | `http://localhost:3000` | Allowed client origin for CORS |
| `MONGODB_URI` | Yes | `mongodb+srv://...` | MongoDB Atlas cluster connection URI |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |
| `JWT_SECRET` | Yes | `(32+ character high entropy)` | Secret key for signing access tokens |
| `JWT_EXPIRES_IN` | No | `15m` | Lifetime of access tokens |
| `REFRESH_TOKEN_SECRET` | Yes | `(32+ character high entropy)` | Secret key for signing refresh tokens |
| `REFRESH_TOKEN_EXPIRES_IN` | No | `7d` | Lifetime of refresh tokens |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` (15 mins) | Window duration for rate limiting |
| `RATE_LIMIT_MAX_REQUESTS`| No | `200` | Maximum requests per IP in window |
| `GEMINI_API_KEY` | No | `AIza...` | Google Gemini API key for live AI Buddy orchestration |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:5000/api/v1` | Backend API URL reachable by client browser |

### Environment Configuration Templates
- `.env.example` — Master template for local development.
- `.env.development.example` — Development defaults with permissive logging and rate limits.
- `.env.staging.example` — Staging cluster template with strict CORS and staging Atlas URI.
- `.env.production.example` — Hardened production template with TLS and high-entropy secret placeholders.

---

## 3. Local Execution Commands

### Option A: Local Docker Compose (Recommended)

1. **Prepare Environment File:**
   ```bash
   cp .env.example .env
   # Update MONGODB_URI with your MongoDB Atlas connection string
   ```

2. **Build & Start Containers:**
   ```bash
   docker compose up --build -d
   ```

3. **Check Container Status & Health:**
   ```bash
   docker compose ps
   ```
   Both `urbanmate-backend` and `urbanmate-frontend` will report `(healthy)`.

4. **Stream Container Logs:**
   ```bash
   # Both services
   docker compose logs -f

   # Backend only
   docker compose logs -f backend

   # Frontend only
   docker compose logs -f frontend
   ```

5. **Stop Application:**
   ```bash
   docker compose down
   ```

---

### Option B: Local Native Execution (Without Docker)

1. **Install Monorepo Dependencies:**
   ```bash
   npm ci
   ```

2. **Build Shared Contracts:**
   ```bash
   npm run build:shared
   ```

3. **Seed Database (Optional):**
   ```bash
   npm run seed:server
   ```

4. **Start Development Servers:**
   ```bash
   # Terminal 1: Backend API (runs on port 5000)
   npm run dev:server

   # Terminal 2: Frontend Client (runs on port 3000)
   npm run dev:client
   ```

---

## 4. Health Checks & Graceful Shutdown

### Health Check Endpoints
- **Backend Health Probe:** `GET http://localhost:5001/api/v1/health` (or `http://localhost:5000/api/v1/health`)
  - Responds with `200 OK`:
  ```json
  {
    "success": true,
    "data": {
      "status": "degraded",
      "uptimeSeconds": 62,
      "service": "urbanmate-server",
      "version": "1.0.0",
      "timestamp": "2026-11-13T15:03:40.417Z",
      "database": {
        "status": "disconnected"
      }
    }
  }
  ```
- **Frontend Health Probe:** `GET http://localhost:3000/` (Responds with `200 OK`).
- **Live OpenAPI 3.0 Documentation:** `GET http://localhost:5001/api/v1/docs/openapi.yaml`

### Graceful Shutdown Lifecycle
Both the backend and frontend support clean termination:
- On receiving `SIGTERM` or `SIGINT`, the Express HTTP listener stops accepting new connections, drains active requests, safely disconnects from MongoDB Atlas via `disconnectDatabase()`, and terminates with code 0.

---

## 5. Automated CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) automatically triggers on pull requests and commits to `main`:

```mermaid
flowchart LR
    A["Push / PR"] --> B["npm ci"]
    B --> C["ESLint"]
    C --> D["tsc --noEmit<br/>(Monorepo Typecheck)"]
    D --> E["Vitest<br/>(118 Unit + E2E Tests)"]
    E --> F["Production Build<br/>(Shared, Server, Client)"]
    F --> G["Docker Buildx<br/>(Backend & Frontend Images)"]
```

---

## 6. Staging & Production Cloud Hosting Options

> **Important:** No public deployment or paid infrastructure will be provisioned without explicit user approval.

### Option 1: AWS (ECS Fargate + CloudFront) — *Enterprise Scalability*
- **Frontend:** AWS CloudFront CDN caching Next.js standalone on ECS Fargate.
- **Backend:** ECS Fargate container running backend tasks in private subnets behind an Application Load Balancer (ALB).
- **Database:** MongoDB Atlas on AWS (VPC Peering for sub-millisecond latency and zero public internet exposure).
- **Secrets:** AWS Secrets Manager.

### Option 2: Google Cloud Platform (Cloud Run) — *Cost-Effective Serverless Containers*
- **Frontend & Backend:** Google Cloud Run (Fully managed serverless container runtime with automatic scale-to-zero during non-peak college hours).
- **Database:** MongoDB Atlas on GCP via Private Service Connect.
- **Secrets:** Google Secret Manager.

### Option 3: Modern PaaS (Railway / Render) — *Fastest Developer Setup*
- **Frontend:** Render Web Service or Railway project container.
- **Backend:** Railway Web Service linked to the monorepo root.
- **Database:** MongoDB Atlas connected via environment variable.
- **SSL:** Automatic Let's Encrypt certificates out-of-the-box.
