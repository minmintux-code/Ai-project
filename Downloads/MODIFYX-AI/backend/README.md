# MODIFYX AI — Backend API

Backend service for **MODIFYX AI**, a 360-degree AI vehicle customization platform built with Node.js, Express.js, MongoDB + Mongoose, JWT authentication, bcrypt password hashing, Multer upload validation, Cloudinary media storage, provider-based AI image editing, and an Indian vehicle modification legal compliance engine.

---

## Architecture (MVC + Services)

```text
backend/
├── .env.example
├── package.json
├── render.yaml
├── README.md
└── src/
    ├── app.js                     # Express setup, security middleware, routes, error handling
    ├── server.js                  # Database connection, HTTP listener, graceful shutdown
    ├── config/
    │   ├── env.js                 # Environment parsing & startup config warnings
    │   ├── database.js            # Mongoose connection, status & ping check
    │   └── cloudinary.js          # Cloudinary SDK setup
    ├── constants/
    │   ├── vehicleAngles.js       # 4 primary directions + 4 optional 45-degree angles
    │   ├── modificationSpecs.js   # Allowed catalogs/enums across all 13 modification domains
    │   └── indianComplianceRules.js # MV Act 1988 & CMVR 1989 reference rules
    ├── models/
    │   ├── User.js
    │   ├── Vehicle.js             # Separate originalPhotos storage (front/rear/left/right + 45°)
    │   ├── ModificationProject.js # Saved builds + 13 modification domains + separate modifiedPhotos
    │   └── AiGenerationJob.js     # Provider job history & error audit trail
    ├── middleware/
    │   ├── authMiddleware.js      # Bearer JWT verification
    │   ├── uploadMiddleware.js    # Multer memoryStorage + MIME & magic-byte validation
    │   ├── validateRequest.js     # ObjectId & required body validation
    │   └── errorMiddleware.js     # Centralized 404 & error serialization
    ├── services/                  # Business logic & external integrations
    ├── controllers/               # HTTP request/response mapping
    ├── routes/                    # Modular Express routers mounted under /api
    └── utils/
```

---

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your secrets and service credentials (never commit `.env`):
   - `MONGODB_URI`: MongoDB Atlas or local MongoDB connection string
   - `JWT_SECRET`: Strong random signing secret (32+ characters)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `AI_IMAGE_PROVIDER` (`openai` | `stability` | `replicate` | `custom`) and `AI_PROVIDER_API_KEY`

---

## Running Locally

```bash
cd backend
npm install
npm run dev
```

Run tests:
```bash
npm run test:unit
npm test
```

Verify health endpoint:
```bash
curl http://localhost:5000/api/health
```

---

## REST API Overview

| Module | Method & Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Server, MongoDB ping, Cloudinary & AI provider readiness |
| **Auth** | `POST /api/auth/register` | Public | Register account (`bcrypt` hashed password + JWT) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate and receive Bearer JWT |
| **Auth** | `GET /api/auth/me` | JWT | Current user profile |
| **Vehicles** | `POST /api/vehicles` | JWT | Add a vehicle (supports multiple vehicles per user) |
| **Vehicles** | `GET /api/vehicles` | JWT | List authenticated user's vehicles |
| **Vehicles** | `GET /api/vehicles/:vehicleId` | JWT | Get owned vehicle + `captureSummary` |
| **Vehicles** | `PATCH /api/vehicles/:vehicleId` | JWT | Update owned vehicle metadata |
| **Vehicles** | `DELETE /api/vehicles/:vehicleId` | JWT | Delete vehicle, projects & Cloudinary assets |
| **Uploads** | `GET /api/uploads/angles` | Public | List 4 primary (`front`, `rear`, `left`, `right`) + 4 optional 45° angles |
| **Uploads** | `POST /api/uploads/vehicles/:vehicleId/angle/:angle` | JWT | Upload single original angle photo (`field: image`) |
| **Uploads** | `POST /api/uploads/vehicles/:vehicleId/batch` | JWT | Upload multiple original angle photos in one multipart request |
| **Uploads** | `DELETE /api/uploads/vehicles/:vehicleId/angle/:angle` | JWT | Delete an uploaded original angle photo |
| **Projects** | `POST /api/projects` | JWT | Create a saved customization project for an owned vehicle |
| **Projects** | `GET /api/projects` | JWT | List saved customization projects (`?vehicleId=&status=`) |
| **Projects** | `GET /api/projects/:projectId` | JWT | Get project details, modifications, modified renders & compliance |
| **Projects** | `PATCH /api/projects/:projectId` | JWT | Update project title, description, or status |
| **Projects** | `DELETE /api/projects/:projectId` | JWT | Delete saved project & AI modified renders |
| **Modifications** | `GET /api/modifications/catalog` | Public | Catalog of all 13 domains (`alloys`, `tyres`, `brakeCalipers`, `sideSkirts`, `spoilers`, `bumpers`, `headlights`, `fogLights`, `roof`, `suspension`, `groundClearance`, `paint`, `interior`) |
| **Modifications** | `GET /api/modifications/:projectId` | JWT | Get project modification configuration |
| **Modifications** | `PATCH /api/modifications/:projectId` | JWT | Update one or more modification domains |
| **Modifications** | `PATCH /api/modifications/:projectId/domain/:domain` | JWT | Update a single modification domain |
| **AI Editing** | `GET /api/ai/providers` | Public | Check supported AI providers & configuration readiness |
| **AI Editing** | `POST /api/ai/generate` | JWT | Trigger provider-based AI edit (`{ projectId, angle }`) saving output separately from original photos |
| **AI Editing** | `GET /api/ai/projects/:projectId/jobs` | JWT | List AI generation jobs for a project |
| **AI Editing** | `GET /api/ai/jobs/:jobId` | JWT | Get individual AI job status |
| **Compliance** | `GET /api/compliance/rules` | Public | List Indian MV Act 1988 & CMVR 1989 compliance rules |
| **Compliance** | `POST /api/compliance/evaluate` | JWT | Evaluate saved project (`{ projectId }`) or modification payload |
| **Compliance** | `GET /api/compliance/projects/:projectId` | JWT | Evaluate & persist Indian compliance report for a project |

---

## Indian Legal Compliance Disclaimer

The compliance engine evaluates modifications against the **Motor Vehicles Act, 1988 (Section 52)**, Supreme Court rulings (*Avishek Goenka v. Union of India*, *RTO v. K. Jayachandra*), **Central Motor Vehicles Rules (CMVR), 1989** (Rules 93, 94, 100, 102–108), and MoRTH advisories. It provides **automated regulatory guidance only** and does not grant official RTO endorsement or ARAI/ICAT certification.

---

## Deploying on Render

1. Push this repository to GitHub/GitLab.
2. Create a new **Web Service** on Render (or import `backend/render.yaml`):
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Configure all secret environment variables (`MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `CLOUDINARY_*`, and optional `AI_*`) in the Render dashboard.
