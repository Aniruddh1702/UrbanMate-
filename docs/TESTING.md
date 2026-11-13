# UrbanMate — Testing Strategy & Guidelines

## 1. Testing Philosophy

UrbanMate adopts a strict quality-first testing pyramid:
1. **Unit Tests (Vitest):** Validate domain services, utility calculations (rent splitting, commute time approximations), and Zod schema transformations.
2. **Integration Tests (Supertest + Vitest):** Validate full HTTP request/response lifecycles, middleware pipelines, error responses, and database repository queries.
3. **End-to-End Tests (Playwright):** Validate student user journeys from landing page 3D discovery to accommodation filtering and AI Buddy conversation.

---

## 2. Test Execution Commands

From the workspace root:

```bash
# Run all backend unit and integration tests
npm run test:server

# Run tests in watch mode during development
cd server && npm run test:watch

# Execute full TypeScript strict type checking
npm run typecheck
```

---

## 3. Mandatory Testing Rules

- **Zero False Claims:** Never report a test as passed unless it was genuinely executed and passed in the terminal.
- **Edge Cases Covered:**
  - Missing or malformed authentication headers.
  - Invalid query parameters (negative page, non-numeric limit, malformed MongoDB ObjectId).
  - Rate limit thresholds.
  - Unexpected internal errors returning sanitized 500 responses without exposing stack traces.

