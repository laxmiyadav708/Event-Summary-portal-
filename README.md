## Club Management System

Fullstack glassmorphism portal for GLA University clubs with a Node/Express + SQLite backend and React frontend. Admins can manage static clubs, events, and member requests while students explore clubs, like/register for events, and track their activity with live counters.

### Tech Stack
- **Backend:** Node.js, Express, SQLite, Multer, JWT, express-validator
- **Frontend:** React (CRA), Axios, react-hot-toast, custom hooks
- **Auth:** JWT (separate admin & student tokens)

### Project Structure
```
backend/
  server.js
  database.js
  models/
  routes/
  middleware/
  uploads/events/
frontend/
  src/
    components/
    hooks/useAuth.js
    services/api.js
```

### Admin Credentials (Static)
| Club | Email | Password | Admin ID |
| --- | --- | --- | --- |
| Tech Club | tech.admin@gla.ac.in | `tech@123` | TECH001 |
| Cultural Society | cultural.admin@gla.ac.in | `cult@123` | CULT001 |
| Sports Committee | sports.admin@gla.ac.in | `sport@123` | SPORT001 |

### Setup
1. **Install dependencies**
   ```bash
   npm install
   npm run install:all
   ```
2. **Configure env**
   - `backend/.env` already contains:
     ```
     DB_PATH=./database.db
     JWT_SECRET=supersecretclubsecret
     PORT=5000
     ```
   - Update `JWT_SECRET` if deploying.
3. **Run dev servers**
   ```bash
   npm run dev
   ```
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000

### Key Endpoints
- **Public:** `GET /api/clubs`, `GET /api/events`, `GET /api/clubs/:clubId`
- **Admin:** `POST /api/admin/login`, `GET/PUT /api/admin/:clubId`, `POST /api/admin/:clubId/events`, request approvals
- **User:** `POST /api/user/register`, `POST /api/user/login`, `POST /api/user/events/:eventId/like`, `POST /api/user/events/:eventId/register`, `POST /api/user/clubs/:clubId/apply`

### Postman Collection
Import `ClubManagement.postman_collection.json` for ready-to-run requests covering admin login, student auth, likes, registrations, and CRUD workflows. Update the `token` variable with issued JWTs when testing protected routes.

### Notes
- Images uploaded via admin land in `backend/uploads/events` and are served from `/uploads/events/...`.
- SQLite DB auto-initialises with static clubs on first run.
- React dashboards keep the provided glassmorphism UI while sourcing live data via Axios.

