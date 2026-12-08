# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 · Open-Book Practical Examination (CSPIT, CHARUSAT)  
**Set:** A — SwiftParcel Courier Booking & Tracking System

A full-stack regional courier booking and tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**, featuring JWT authentication, role-based access control, in-memory caching (`node-cache`), and event-driven asynchronous notifications (`EventEmitter`).

---

## Project Structure

```text
├── .env.example          # Backend environment template (MONGO_URI, JWT_SECRET, PORT)
├── .gitignore
├── README.md
├── frontend/             # React + Vite frontend
│   ├── .env.example      # Frontend environment template (VITE_API_URL)
│   └── src/
│       ├── api/
│       ├── components/   # NavBar, Footer, ParcelCard, ProtectedRoute
│       ├── context/      # AuthContext
│       └── pages/        # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
└── backend/              # Express + Mongoose REST API
    ├── events/           # Custom ParcelEventEmitter
    ├── listeners/        # Async SMS notification listener
    ├── middleware/       # requestLogger, authGuard, authorize, validateParcel, 404 & errorHandler
    ├── models/           # Customer, Hub, Parcel
    ├── routes/           # /api/v1/auth, /api/v1/hubs, /api/v1/parcels
    ├── utils/            # node-cache instance
    ├── seed.js           # Seeds hubs (including 1 non-operational) and demo users
    └── server.js
```

---

## Setup & Run Instructions

### 1. Environment Variables
Create a `.env` file in the project root based on `.env.example`:
```env
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```
Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000
```

### 2. MongoDB Setup & Seeding
1. Ensure MongoDB Community Server (local) or MongoDB Atlas is running and reachable at `MONGO_URI`.
2. Seed initial hubs (4 hubs, with 1 set to `isOperational: false`) and demo accounts:
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   - Demo Customer: `customer@swiftparcel.in` / `Customer@123`
   - Demo Agent: `agent@swiftparcel.in` / `Agent@123`

### 3. Start the Backend
```bash
cd backend
node server.js
# or: npm start
```
The API server starts on `http://localhost:5000` (exposing `/api/v1/*`).

### 4. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite dev URL (typically `http://localhost:5173`).

---

## Task 2: Lazy Loading Bundle-Size Comparison

Measured with `npm run build` (`vite build`) on the production frontend bundle:

| Build Configuration | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (`import AgentPanel`) | `292.37 kB` (gzip: `92.16 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `290.40 kB` (gzip: `92.11 kB`) | `3.32 kB` (gzip: `1.04 kB`) |

---

## Task 3: Richardson Maturity Model Analysis

This API reaches **Level 2 (HTTP Verbs + Resource URIs + Status Codes)** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels/*`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 5: Cache Timing Measurements (`GET /api/v1/hubs`)

Measured server-side via `requestLogger` (cache invalidated between each `MISS` using `PATCH /api/v1/hubs/:id`):

| Request # | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (`node-cache`) |
| --- | --- | --- |
| 1 | `2.46 ms` | `0.68 ms` |
| 2 | `2.04 ms` | `0.52 ms` |
| 3 | `1.99 ms` | `0.50 ms` |
| **Average** | **`2.16 ms`** | **`0.57 ms`** |

**Interpretation:** Serving `GET /api/v1/hubs` from `node-cache` eliminates the MongoDB round-trip and query serialization, reducing average response time by ~74% (`2.16 ms` → `0.57 ms`).

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 stateless backend instances behind a load balancer, an in-process `node-cache` creates **cache inconsistency**: each instance holds its own private memory, so invalidating `hubs:all` on instance 1 leaves stale data on instances 2 and 3. Similarly, an in-process `EventEmitter` only notifies listeners inside the single Node process that emitted the event, and any queued `setTimeout` work is lost if that instance restarts. To preserve **stateless service design**, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a distributed message broker/queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka**.
