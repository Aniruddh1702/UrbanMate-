# Architecture Decision Record (ADR) 0001: Backend Architecture

**Date:** 2026-11-13  
**Status:** Approved  
**Deciders:** Senior Software Architect, Lead Backend Engineer  

---

## Context

UrbanMate requires a robust, scalable backend to support:
1. Geospatial queries across thousands of verified accommodation listings.
2. AI Buddy conversational orchestration with streaming (SSE/WebSocket), multi-turn state, and tool-calling execution.
3. Strict separation of concerns between client rendering, public student endpoints, and privileged administrative/moderation operations.
4. Independent scaling of computational workloads (AI orchestration and database queries) from client asset delivery (3D WebGL assets, pages).

Two principal architectures were evaluated:
- **Option 1: Standalone Node.js + Express API**
- **Option 2: Next.js Route Handlers (Unified Full-Stack)**

---

## Evaluation Matrix

| Criterion | Option 1: Standalone Express API | Option 2: Next.js Route Handlers |
| :--- | :--- | :--- |
| **Separation of Concerns** | Strict: dedicated repository/service layers with zero UI coupling | Moderate: risk of mixing UI rendering and API logic |
| **AI Streaming & Long Connections** | Native SSE / WebSocket support; no serverless execution timeout limits | Serverless timeouts (10s-60s on typical hosting) constrain deep tool loops |
| **Database Connection Pooling** | Persistent Mongoose connection pool maintained across requests | Ephemeral serverless invocations can exhaust connection pools without proxy |
| **Testing & CI Speed** | Supertest + Vitest executes in milliseconds without bundling Next.js runtime | Requires Next.js server harness; slower test runs |
| **Independent Scaling & Cost** | Backend scales on compute; frontend cached on CDN edge | Shared compute profile; frontend SSR spikes impact API latency |
| **Security Surface** | Isolated environment variables and hardened perimeter (Helmet, dedicated CORS) | Client-server boundary requires vigilant care to prevent token leakage |

---

## Decision

We select **Option 1: Standalone Node.js + Express API**.

To maintain type safety without duplicating code, we will organize the codebase as a clean monorepo with:
- `server`: Standalone Express API application.
- `client`: Next.js 3D application.
- `packages/shared`: Shared Zod validation schemas and TypeScript domain contracts.

---

## Consequences

### Positive
- Predictable, low-latency database queries with persistent MongoDB connection pooling.
- Clean hexagonal/layered domain architecture.
- Full flexibility for AI Buddy multi-step tool execution and streaming.
- Ability to independently containerize and deploy the API to container platforms (AWS ECS, Railway, Render).

### Negative / Trade-offs
- Requires managing two runtime configurations (`server` and `client`) instead of a single Next.js app.
- Mitigation: Unified root monorepo scripts (`npm run build`, `npm run test`, `npm run dev`) ensure seamless developer workflow.

