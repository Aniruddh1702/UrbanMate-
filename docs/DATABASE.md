# UrbanMate — Database Design & Data Architecture

## 1. Overview

UrbanMate uses **MongoDB Atlas** as its primary data store. MongoDB is chosen for its native GeoJSON geospatial indexing (`2dsphere`), dynamic schema evolution for diverse accommodation amenities, and high-performance read scalability.

To prevent runtime errors and schema drift, all data access is strictly governed by **Mongoose** models on the backend and validated by **Zod** schemas at the API boundary.

---

## 2. Core Entities & Relationships

```mermaid
erDiagram
    User ||--o| StudentProfile : "has profile"
    User ||--o{ AccommodationListing : "owns/manages"
    User ||--o{ ListingReview : "writes"
    User ||--o{ SavedItem : "saves"
    User ||--o{ Report : "files"
    User ||--o{ AIConversation : "initiates"

    City ||--o{ College : "contains"
    City ||--o{ AccommodationListing : "locates"
    College ||--o{ AccommodationListing : "nearby"

    AccommodationListing ||--o{ ListingReview : "receives"
    AccommodationListing ||--o{ SavedItem : "referenced by"
    AccommodationListing ||--o{ Report : "target of"

    AIConversation ||--o{ AIMessage : "contains"
```

---

## 3. Entity Specifications & Indexes

### 3.1 `User`
* **Purpose:** Core authentication and account management.
* **Fields:**
  * `_id`: ObjectId
  * `email`: String (unique, indexed, lowercased, trimmed)
  * `passwordHash`: String (argon2id or bcrypt)
  * `fullName`: String
  * `role`: Enum (`student`, `verified_student`, `service_provider`, `moderator`, `admin`)
  * `isEmailVerified`: Boolean (default `false`)
  * `phoneNumber`: String (optional, verified via OTP)
  * `status`: Enum (`active`, `suspended`, `banned`)
  * `refreshTokenHash`: String (optional)
  * `createdAt`: Date
  * `updatedAt`: Date
* **Indexes:**
  * `{ email: 1 }` (unique)
  * `{ role: 1 }`

### 3.2 `StudentProfile`
* **Purpose:** Student-specific preferences, college affiliation, and lifestyle traits.
* **Fields:**
  * `_id`: ObjectId
  * `userId`: ObjectId (ref: `User`, unique)
  * `collegeId`: ObjectId (ref: `College`)
  * `course`: String
  * `graduationYear`: Number
  * `budget`: { minRent: Number, maxRent: Number }
  * `lifestyle`:
    * `diet`: Enum (`vegetarian`, `non_vegetarian`, `jain`, `vegan`, `any`)
    * `sleepSchedule`: Enum (`early_bird`, `night_owl`, `flexible`)
    * `cleanliness`: Enum (`strict`, `moderate`, `relaxed`)
    * `smoking`: Boolean
    * `drinking`: Boolean
  * `verificationStatus`: Enum (`unverified`, `pending`, `verified`, `rejected`)
  * `idCardDocumentUrl`: String (optional, secure S3/GCS bucket)

### 3.3 `City` & `College`
* **Purpose:** Geographic and educational anchor points for students.
* **`City` Fields:**
  * `name`: String (e.g., "Delhi NCR", "Bengaluru", "Pune")
  * `state`: String
  * `location`: GeoJSON Point `{ type: "Point", coordinates: [lng, lat] }`
  * `popularLocalities`: Array of Strings
  * `isActive`: Boolean
* **`College` Fields:**
  * `name`: String (e.g., "Delhi University - North Campus", "IIT Delhi")
  * `cityId`: ObjectId (ref: `City`)
  * `campus`: String (e.g., "North Campus", "South Campus")
  * `location`: GeoJSON Point `{ type: "Point", coordinates: [lng, lat] }`
  * `address`: String
* **Indexes:**
  * `{ "location": "2dsphere" }`

### 3.4 `AccommodationListing`
* **Purpose:** Student housing properties (PGs, hostels, private rooms, flats).
* **Fields:**
  * `title`: String
  * `description`: String
  * `type`: Enum (`pg`, `hostel`, `shared_flat`, `private_room`)
  * `targetGender`: Enum (`boys`, `girls`, `co_ed`)
  * `cityId`: ObjectId (ref: `City`)
  * `nearestCollegeId`: ObjectId (ref: `College`)
  * `address`: String
  * `locality`: String
  * `location`: GeoJSON Point `{ type: "Point", coordinates: [lng, lat] }`
  * `pricing`:
    * `singleOccupancyPrice`: Number (optional)
    * `doubleOccupancyPrice`: Number (optional)
    * `tripleOccupancyPrice`: Number (optional)
    * `securityDeposit`: Number
    * `noticePeriodDays`: Number
  * `amenities`: Array of Enums (`wifi`, `ac`, `food_included`, `attached_washroom`, `power_backup`, `cctv`, `laundry`, `biometric`, `no_curfew`)
  * `images`: Array of `{ url: String, isVerified: Boolean, caption: String }`
  * `verification`:
    * `status`: Enum (`unverified`, `verified`, `rejected`)
    * `verifiedAt`: Date
    * `verifiedBy`: ObjectId (ref: `User`)
  * `averageRating`: Number (default 0)
  * `reviewCount`: Number (default 0)
* **Critical Indexes:**
  * `{ "location": "2dsphere" }` (Powers proximity search)
  * `{ cityId: 1, type: 1, "verification.status": 1 }`
  * `{ nearestCollegeId: 1, "pricing.doubleOccupancyPrice": 1 }`

### 3.5 `AIConversation` & `AIMessage`
* **Purpose:** State storage for student conversations with the AI Buddy.
* **Fields:**
  * `conversationId`: UUID / ObjectId
  * `userId`: ObjectId (ref: `User`)
  * `role`: Enum (`user`, `assistant`, `system`, `tool`)
  * `content`: String
  * `toolCalls`: Array of `{ toolName: String, parameters: Object, executionResult: Object }`
  * `createdAt`: Date
* **Indexes:**
  * `{ conversationId: 1, createdAt: 1 }`
  * `{ userId: 1, createdAt: -1 }`

---

## 4. Geospatial Query Performance Standards

All location-based accommodation and service queries must:
1. Utilize `$nearSphere` or `$geoWithin` with distance bounds (`$maxDistance` in meters).
2. Avoid unbounded polygon scans by always pre-filtering with `cityId` or `status: "verified"`.
3. Never expose internal coordinates to external scraping; coordinate jitter may be applied for private host listings until booking inquiry.

