# Temple Hostel Room Booking System

React (Vite) frontend + Spring Boot 3 / Java 21 backend + MongoDB Atlas.
Pilgrims need no account. **There is no login anywhere in this version**: the admin dashboard lives at `/admin`.

```
temple-hostel/
├── backend/    Spring Boot (controller / service / repository / model / dto / exception / config)
└── frontend/   React + Vite + React Router + Axios
```

## 1. MongoDB Atlas (free M0)
1. Create a free account at https://www.mongodb.com/cloud/atlas and a **M0 Free** cluster.
2. Database Access: add a database user (username + password).
3. Network Access: add `0.0.0.0/0` (Render's free tier has no fixed IP). The database password is your protection.
4. Connect, Drivers, copy the connection string:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. Collections (`rooms`, `bookings`, `settings`) and indexes are created automatically on first run.

## 2. Run the backend locally (Windows PowerShell)
Requires JDK 21 and Maven 3.9+.
```powershell
cd temple-hostel\backend
$env:MONGODB_URI = "mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority"
$env:MONGODB_DATABASE = "temple_hostel"
$env:FRONTEND_URL = "http://localhost:5173"
mvn spring-boot:run
```
Check: http://localhost:8080/api/contact should return JSON.
(Env vars set this way last only for the current PowerShell window.)

## 3. Run the frontend locally
Requires Node.js 20+.
```powershell
cd temple-hostel\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```
Open http://localhost:5173. Admin: http://localhost:5173/admin

First steps: Admin, Contact settings (set real phone/WhatsApp), then Rooms, Add room.

## 4. Deploy

### GitHub
```powershell
cd temple-hostel
git init
git add .
git commit -m "Temple hostel booking system"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/temple-hostel.git
git push -u origin main
```
`.gitignore` already excludes `.env` files. Never commit your Atlas password.

### Backend on Render (Docker)
1. Render, New, Web Service, connect your GitHub repo.
2. Root Directory: `backend`. Runtime: **Docker** (uses `backend/Dockerfile`, Java 21). Instance type: Free.
3. Environment variables:
   - `MONGODB_URI` = your Atlas connection string
   - `MONGODB_DATABASE` = `temple_hostel`
   - `FRONTEND_URL` = your Vercel URL (add after step below), e.g. `https://temple-hostel.vercel.app`
4. Deploy. Test `https://YOUR-SERVICE.onrender.com/api/contact`.
Free Render services sleep after inactivity, so the first request can take about a minute.

### Frontend on Vercel
1. Vercel, Add New Project, import the repo. Root Directory: `frontend`. Framework: Vite.
2. Environment variable: `VITE_API_URL` = `https://YOUR-SERVICE.onrender.com/api`
3. Deploy, then put the Vercel URL into Render's `FRONTEND_URL` and redeploy the backend (CORS).
`vercel.json` makes page refreshes on `/rooms`, `/admin` etc. work.

Check the current free-tier limits of Atlas, Render and Vercel before going live.

## 5. How booking rules work
- A submitted request is always `PENDING` and gets a reference like `TH-20261122-K7M2Q`.
- Approving checks: room not under maintenance, capacity >= pilgrims, and no other APPROVED booking overlapping the stay (check-out day is free for the next guest). Leave the room on "automatic" and the smallest suitable room of the preferred type is chosen.
- Approvals run under a server-side lock, so double booking cannot happen on a single instance (what Render free provides).
- Rejected, cancelled and pending bookings never block a room.
- Public endpoints return only rooms, status and contact details, never booking records.

## 6. Important: the admin area is open
You asked for no authentication, so anyone who opens `/admin` (or calls `/api/admin/*`) can see pilgrim details and change bookings. The link is only a small "Admin" text in the footer, but that is not protection. Before real use, at minimum put the admin behind something simple (for example Vercel password protection, or a single shared password in Spring Boot). I can add that whenever you want.

## 7. Manual test checklist
Home navigation, room check, booking validation (bad number, past date, 0 days), submit and see reference, find it in Admin, Approve with a room, submit an overlapping request and try approving the same room (must be refused), Reject with reason, Cancel, add/edit/delete room, maintenance toggle, change Contact settings and see them on the public site, tel/WhatsApp links on a phone.
