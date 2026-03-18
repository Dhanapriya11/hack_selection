# Vyntra — Smart Event Management System

Hackathon-ready full-stack event platform with modern glassmorphism UI.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS + Framer Motion + Recharts + Axios
- Backend: Node.js + Express + MongoDB (Mongoose)
- Auth: JWT role-based auth (`user`, `admin`)
- QR: `qrcode` generation + `html5-qrcode` scanner

## Features
- Modern UI/UX: glass cards, gradients, responsive dashboard, dark mode toggle
- Auth pages: signup/login with role-based redirection
- User module: event listing, search/filter, event details, ticket booking, QR ticket card, profile
- Admin module: stats dashboard, create event, manage events, scanner page, analytics charts
- Bonus: onboarding screen, recommendations endpoint, category heatmap analytics, toast feedback, skeleton loaders

## Folder Structure
```text
hack/
├─ backend/
│  ├─ .env.example
│  ├─ package.json
│  └─ src/
│     ├─ config/db.js
│     ├─ controllers/
│     │  ├─ adminController.js
│     │  ├─ authController.js
│     │  ├─ eventController.js
│     │  └─ ticketController.js
│     ├─ middlewares/
│     │  ├─ authMiddleware.js
│     │  └─ errorMiddleware.js
│     ├─ models/
│     │  ├─ Event.js
│     │  ├─ Ticket.js
│     │  └─ User.js
│     ├─ routes/
│     │  ├─ adminRoutes.js
│     │  ├─ authRoutes.js
│     │  ├─ eventRoutes.js
│     │  └─ ticketRoutes.js
│     ├─ utils/generateToken.js
│     └─ server.js
├─ frontend/
│  ├─ .env.example
│  ├─ package.json
│  ├─ tailwind.config.js
│  └─ src/
│     ├─ api/axios.js
│     ├─ components/
│     │  ├─ layout/
│     │  └─ ui/
│     ├─ context/
│     ├─ pages/
│     │  ├─ admin/
│     │  ├─ auth/
│     │  ├─ common/
│     │  └─ user/
│     ├─ App.jsx
│     ├─ main.jsx
│     └─ index.css
├─ package.json
└─ README.md
```

## Environment Variables
### Backend (`backend/.env`)
Copy from `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/vyntra
JWT_SECRET=super_secret_change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Setup Instructions
1. Install root tools:
   ```bash
   npm install
   ```
2. Install frontend + backend packages:
   ```bash
   npm run install:all
   ```
3. Create env files:
   - `backend/.env` from `backend/.env.example`
   - `frontend/.env` from `frontend/.env.example`
4. Make sure MongoDB is running locally.
5. Start both apps:
   ```bash
   npm run dev
   ```

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Role Notes
- `user`: attendee flow (events, ticket booking, QR ticket)
- `admin`: organizer flow (dashboard, create/manage events, scanner, analytics)

## QR Check-In API Test (Postman)
- Import collection: [postman/Vyntra-QR-CheckIn.postman_collection.json](postman/Vyntra-QR-CheckIn.postman_collection.json)
- Ensure services are running:
   - MongoDB on `27017`
   - Backend on `http://localhost:5000`

Run requests in this order:
1. `1. Health`
2. `2. Signup User`
3. `3. Signup Admin`
4. `4. Login User (save userToken)`
5. `5. Login Admin (save adminToken)`
6. `6. Create Event (admin)`
7. `7. Purchase Ticket (user)`
8. `9. Check-In (admin) - New API`
9. `10. Check-In Again (expect Already Used)`

Expected responses:
- First check-in: `Entry Allowed`
- Second check-in (same ticket): `Already Used`
- Invalid ticketId: `Invalid ticketId` / `Invalid Ticket`

### Core endpoints
- `POST /api/tickets/check-in` (body: `{ "ticketId": "..." }`)
- `POST /api/check-in` (alias, same behavior)

### QR Payload format used in tickets
```json
{
   "ticketId": "...",
   "userId": "...",
   "eventId": "...",
   "checkInStatus": "not-checked-in"
}
```
