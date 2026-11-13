# UrbanMate — Security Architecture & Threat Model

## 1. Security Tenets

1. **Defense in Depth:** Security controls exist at the network boundary, routing layer, application layer, and database layer.
2. **Zero Direct DB Access for AI:** The AI Buddy interacts solely through vetted, parameterized backend tool-calling functions.
3. **No Leaked Secrets:** Environment variables, API keys, and connection strings are strictly confined to runtime environments and excluded from version control and client bundles.
4. **Least Privilege (RBAC):** Every endpoint validates minimum required roles (`student`, `verified_student`, `service_provider`, `moderator`, `admin`).

---

## 2. Threat Vector Mitigation

| Vector | Mitigation Strategy |
| :--- | :--- |
| **NoSQL Injection** | Mongoose strict schemas + Zod validation strictly strips unpermitted object operators (e.g., `$gt`, `$where`). |
| **Cross-Site Scripting (XSS)** | React JSX auto-escaping on frontend, Helmet security headers (`X-XSS-Protection`, `Content-Security-Policy`), input sanitization on backend. |
| **Cross-Site Request Forgery (CSRF)** | `SameSite=Strict` cookie policies, Authorization bearer headers, and origin verification. |
| **Credential & Brute Force Attacks** | IP and route-specific rate limiting via `express-rate-limit`, bcrypt/argon2 password hashing with high work factors. |
| **AI Prompt Injection** | Input sanitization, strict system instruction boundaries, JSON schema enforcement on all AI tool parameters, and required user confirmation before sensitive state mutations. |
| **Scraper Abuse & Data Harvesting** | Stricter rate limits on listing search endpoints, coordinate jittering on private accommodations, and obfuscation of landlord phone numbers behind authenticated inquiries. |

---

## 3. Standard HTTP Security Headers (via Helmet)

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://*.cloudinary.com", "https://*.s3.amazonaws.com"],
      connectSrc: ["'self'", "https://api.urbanmate.internal"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
}));
```

---

## 4. Role-Based Access Control (RBAC) Matrix

| Resource / Action | Public / Guest | Student | Verified Student | Service Provider | Moderator | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Browse Listings | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Compare Accommodations | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| AI Buddy Chat | ⚠️ (Rate Limited) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Save / Bookmark Listing | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Post Listing Review | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| File Safety Report | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Service Listing | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Review Queue & Moderate | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| System Audit Logs & Config | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

