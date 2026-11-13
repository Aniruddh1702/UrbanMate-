# UrbanMate — Product Requirements Document (PRD)

**Product Name:** UrbanMate  
**Tagline:** Your buddy in every new city  
**Target Audience:** College students relocating to unfamiliar cities (starting in Tier 1 and major student education hubs in India)  
**Status:** Living Product Specification  

---

## 1. Executive Summary

UrbanMate is a dedicated student relocation and urban companion platform designed to solve the disorientation, vulnerability, and friction college students face when moving to a new city for higher education. 

Rather than functioning as a transactional classifieds portal, UrbanMate serves as an intelligent, verified local companion covering all phases of student transition: from pre-arrival accommodation discovery and roommate matching to daily survival (tiffin, transport, laundry, Wi-Fi) and community integration.

---

## 2. Core Pillars & Functional Requirements

### 2.1 Student Onboarding & Profiles
- **Authentication:** Secure email/password and verified college email support.
- **Student Profile:**
  - Enrolled college / university campus.
  - Course, year of study, budget ranges.
  - Lifestyle preferences: dietary habits (veg/non-veg), sleep schedules (early bird/night owl), cleanliness standards, study habits, smoking/drinking preferences.
  - Verification badge for validated students.

### 2.2 Accommodation Discovery (PGs, Hostels, Flats)
- **Inventory Types:** Paying Guest (PG) accommodations, private student hostels, shared flats, independent rooms.
- **Search & Filters:**
  - Distance/commute time to enrolled college.
  - Budget (monthly rent range, security deposit).
  - Occupancy: Single, double, triple sharing.
  - Amenities: Attached washroom, Wi-Fi, air conditioning, food included, power backup, curfew/no curfew, laundry, biometric security.
  - Verified badges with inspection timestamps and verified photos.
- **Geospatial Capabilities:** Proximity queries, commute duration calculation, local neighborhood safety indicators.

### 2.3 Accommodation Comparison & Verification
- Side-by-side comparison matrix (up to 3 properties) evaluating:
  - Price per head vs total rent.
  - Inclusions (meals, electricity sub-meter, maintenance).
  - Walking/metro distance to campus.
  - Transparent student reviews and ratings (Cleanliness, Food Quality, Landlord/Warden Behavior, Wi-Fi Reliability, Safety).

### 2.4 AI Buddy (The Core Differentiator)
- **Role:** An empathetic, knowledgeable local senior/buddy that answers student queries naturally.
- **Capabilities:**
  - Conversational search over verified listings ("Find me a double-sharing PG near North Campus with food and no curfew under ₹12,000").
  - Budget planning and comparison assistance.
  - Local survival tips (best commute route to campus, cheapest stationery/print shops, emergency healthcare).
  - Multilingual support: Natural conversation in English, Hinglish, Hindi, and regional languages.
- **Strict Guardrails:**
  - Orchestrated via backend tool calling only.
  - Strictly grounded in real UrbanMate database entries — zero hallucination of listings, rates, contact numbers, or availability.
  - Zero direct or unrestricted database access.
  - User confirmation required before initiating actions (saving a listing, submitting inquiries).

### 2.5 Transport Guidance
- Direct campus transit advisory: Metro station connectivity, feeder bus routes, auto/e-rickshaw stand locations, and average last-mile fares.
- Late-night travel safety ratings for common student routes.

### 2.6 Local Services & Daily Living
- **Tiffin / Meal Services:** Monthly subscription meal providers, menu options, hygiene ratings, trial meal bookings.
- **Essential Services:** Verified nearby laundromats, water can suppliers, room cleaning, Wi-Fi broadband vendors.
- **Medical & Emergency:** 24/7 pharmacies, student-friendly clinics, emergency contact numbers.

### 2.7 Safety, Reporting & Moderation
- Instant incident and listing reporting mechanism (scam detection, misleading photos, security deposit fraud, harassment).
- Moderation review queue with SLA tracking.

### 2.8 Administration Dashboard
- Separate, role-based access for system administrators and moderators.
- Listing verification and publishing workflows.
- Audit logging for all critical operations (listing changes, status overrides, user bans).
- Analytics on search trends, housing demand hotspots, and service provider reliability.

---

## 3. Non-Functional Requirements

### 3.1 Performance
- API response times < 150ms for 95th percentile on read endpoints.
- AI Buddy streaming response first token latency < 800ms.
- 3D asset optimization: Lightweight GLTF models with Draco compression, target total initial bundle < 2.5MB.

### 3.2 Security
- Strict JWT authentication with secure HTTP-only cookies and refresh token rotation.
- Role-Based Access Control (RBAC): Student, Verified Student, Service Provider, Moderator, Administrator.
- NoSQL injection prevention, strict CORS whitelist, Helmet security headers, fine-grained rate limiting.
- Zero secrets or private keys in client code or version control.

### 3.3 Visual & UX Standards
- Immersive, 3D-inspired tactile visual theme (warm ivory, charcoal, deep teal, muted orange accents).
- Strictly **no purple/violet gradients**.
- Clean accessibility (WCAG AA compliant) with graceful 2D fallbacks on low-spec hardware or mobile devices.

