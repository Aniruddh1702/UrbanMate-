# UrbanMate — System Architecture Document

## 1. System Overview

UrbanMate follows a decoupled client-server architecture organized within a modern monorepo. The backend operates as a standalone, stateless Node.js + Express API server, while the frontend is an immersive Next.js 3D application. A shared package standardizes types, DTOs, and validation schemas across both tiers.

```mermaid
flowchart TD
    Client["Client: Next.js (App Router + Three.js / R3F)"]
    AdminClient["Admin Dashboard (Role-Gated Next.js)"]
    
    Shared["packages/shared (Zod Schemas + TS Types)"]
    Shared -.-> Client
    Shared -.-> AdminClient
    Shared -.-> Backend
    
    subgraph BackendInfrastructure ["Backend API: Node.js + Express (apps/server)"]
        Gateway["Rate Limiting + CORS + Helmet + Auth Middleware"]
        Controllers["Controllers (HTTP Request/Response)"]
        Services["Domain Services (Business Logic)"]
        AIOrchestrator["AI Buddy Orchestrator (Tool Calling Engine)"]
        Repo["Repositories (Data Access)"]
        
        Gateway --> Controllers
        Controllers --> Services
        Controllers --> AIOrchestrator
        AIOrchestrator --> Services
        Services --> Repo
    end

    Client -->|HTTPS / JSON / SSE| Gateway
    AdminClient -->|HTTPS / JSON| Gateway
    
    Repo --> DB[("MongoDB Atlas (2dsphere geospatial + compound indexes)")]
    AIOrchestrator --> AIProvider["AI Provider (Gemini / OpenAI API Adapter)"]
```

---

## 2. Layered Backend Architecture

The backend strictly enforces separation of concerns:

1. **Routes (`/src/routes/v1`)**: Route declarations and middleware attachments. Zero business logic.
2. **Middleware (`/src/middleware`)**: Authentication token validation, role-based authorization (RBAC), request validation via Zod, rate limiting, and centralized error catching.
3. **Controllers (`/src/controllers`)**: Parse incoming HTTP request payloads, invoke appropriate service methods, and return standardized API responses.
4. **Services (`/src/services`)**: Core business rules, validation of domain invariants, transaction management, and coordination between repositories.
5. **AI Orchestration (`/src/services/ai`)**: Manages conversational context, prompt templates, and executes vetted tool calls against service interfaces. Never queries MongoDB directly.
6. **Repositories (`/src/repositories`)**: Encapsulates all direct database queries, Mongoose operations, and geospatial indexing logic.
7. **Models (`/src/models`)**: Mongoose schema definitions, field validations, indexes, and document interfaces.

---

## 3. Standardized API Response Contract

All backend endpoints return a consistent envelope structure:

```typescript
// Success Response
interface ApiResponseSuccess<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Error Response
interface ApiResponseError {
  success: false;
  error: {
    code: string;           // Machine-readable code, e.g. "RESOURCE_NOT_FOUND"
    message: string;        // Human-readable message
    details?: unknown;      // Detailed validation breakdown (e.g., Zod issues)
  };
}
```

---

## 4. Database & Geospatial Strategy

- **Database:** MongoDB Atlas (M10+ tier).
- **Coordinate Standard:** GeoJSON Point format (`{ type: "Point", coordinates: [longitude, latitude] }`).
- **Spatial Indexing:** `2dsphere` indexes on accommodation and service listings to power `$nearSphere` and `$geoWithin` queries for campus-distance sorting.
- **Compound Indexes:** Compound indexes on `(cityId, collegeId, pricePerMonth, status)` to ensure lightning-fast filtered search without full collection scans.

