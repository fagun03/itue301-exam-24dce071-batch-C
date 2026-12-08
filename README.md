# SwiftParcel Courier Booking & Tracking System (SET A)

**Course:** ITUE301 — Advanced Web Development Frameworks (Open-Book Practical Exam)  
**Repository:** `itue301-exam-24dce071-batch--C`  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) + `jsonwebtoken` + `bcrypt` + `node-cache` + Node.js `EventEmitter`

---

## Project Structure

```text
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB is installed and running locally on `mongodb://127.0.0.1:27017` (or configure a MongoDB Atlas URI).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_secret_key
   ```
3. Seed initial hubs (3 hubs, including 1 non-operational) and demo accounts (`agent@swiftparcel.in` / `Agent@123`, `customer@swiftparcel.in` / `Customer@123`):
   ```bash
   cd backend
   npm install
   node seed.js
   ```

---

## Run Instructions

### Backend
The backend starts with `node server.js` or `npm start`:
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API listens on `http://localhost:5000` (base path `/api/v1`).

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle-Size Evidence

`AgentPanel` is loaded dynamically using `React.lazy(() => import('./pages/AgentPanel'))` wrapped in `<Suspense fallback={...}>` in `frontend/src/App.jsx`.

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Lazy Chunk Emitted |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `276.15 kB` | `87.13 kB` | None (single JS bundle) |
| After lazy loading (`React.lazy` + `Suspense`) | `276.89 kB` | `87.43 kB` | `AgentPanel-DCWiyYEP.js` (`0.67 kB`, gzip `0.40 kB`) |

*Note:* `AgentPanel` is isolated into its own separate chunk (`AgentPanel-DCWiyYEP.js`) and downloaded only when a user navigates to `/agent`. The main chunk increases slightly (`+0.74 kB`) due to Vite's async chunk-preload runtime (`__vitePreload`), while keeping route-specific agent UI code out of the initial load path.

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resource URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`, `/api/v1/parcels/:id/status`) and pairs them with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON resources without hypermedia/HATEOAS `_links` controls for state transitions.

---

## Task 5: Caching & Event-Driven Processing Evidence

### (b) `GET /api/v1/hubs` Cache Timing Table (`node-cache`, TTL = 60s)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `22.73 ms` | `3.90 ms` |
| 2 | `8.69 ms` | `3.44 ms` |
| 3 | `7.40 ms` | `4.58 ms` |
| **Average** | **`12.94 ms`** | **`3.97 ms`** |

**Interpretation:** Cache hits (`3.97 ms` average) are roughly **3.3x faster** than cache misses (`12.94 ms` average) because `HIT` responses serve the pre-fetched hub list directly from in-memory RAM via `node-cache`, avoiding MongoDB network round-trips and BSON deserialization.

### (c) Non-Blocking EventEmitter Console Evidence

```text
[NOTIFY] start 2026-12-08T08:57:44.089Z | Sending SMS for SP1796720264079975 (Mumbai) to test_1796720263278@swiftparcel.in
[POST] [/api/v1/parcels] [201] [18.93 ms]
...
[NOTIFY] done  2026-12-08T08:57:46.097Z | SMS dispatched for SP1796720264079975
```
`POST /api/v1/parcels` completes and logs `201` in `18.93 ms`, while `[NOTIFY] done` finishes ~2 seconds later asynchronously.

### (d) Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance holds isolated local memory. With `node-cache`, when an agent hits Instance A (`PATCH /hubs/:id`) and invalidates its cache, Instances B and C continue serving stale hub data until their 60s TTL expires; similarly, an in-process `EventEmitter` only triggers listeners inside the instance that handled `POST /parcels`, risking lost notifications on restart or preventing separate worker scaling. To keep the API tier truly **stateless**, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a durable distributed message broker/queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka** consumed by dedicated worker processes.
