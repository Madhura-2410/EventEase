# EventEase – Smart Event Management Platform

Full-stack event management with JWT auth, seat mapping, dynamic pricing, recommendations, gamification, fraud detection, real-time Socket.IO, and offline ticket caching.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Socket.IO Client
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Socket.IO

## Project Structure

```
eventease/
├── client/          # React frontend
└── server/          # Express API
```

## Installation

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### Backend

```bash
cd server
npm install
cp .env.example .env   # Edit MONGODB_URI and JWT_SECRET
npm run seed           # Seed demo data
npm run dev            # http://localhost:5000
```

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev            # http://localhost:5173
```

## Demo Accounts (after seed)

| Role      | Email                    | Password      |
|-----------|--------------------------|---------------|
| Admin     | admin@eventease.com      | admin123      |
| Organizer | organizer@eventease.com  | organizer123  |
| User      | user@eventease.com       | user1234      |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/events | List/search events |
| POST | /api/events | Create event (organizer) |
| POST | /api/bookings | Book seats |
| GET | /api/recommendations/trending | Trending events |
| GET | /api/gamification/leaderboard | Leaderboard |
| GET | /api/fraud | Fraud alerts (admin) |

## Socket.IO Events

- `joinEvent`, `lockSeat`, `unlockSeat` – Real-time seat locking
- `liveBooking`, `analyticsUpdate` – Live updates
- `sendMessage`, `newMessage` – Event chat

## Deployment

### MongoDB Atlas

1. Create cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add connection string to `MONGODB_URI`

### Render (Backend)

1. Connect repo, set root to `server`
2. Build: `npm install`, Start: `npm start`
3. Set env vars from `.env.example`

### Vercel (Frontend)

1. Import `client` folder
2. Set `VITE_API_URL` and `VITE_SOCKET_URL` to Render API URL

## Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@eventease.com","password":"user1234"}'

# List events
curl http://localhost:5000/api/events
```

## Features Checklist

- [x] JWT Authentication & RBAC
- [x] Event CRUD & Organizer Dashboard
- [x] Ticket Booking + QR Codes
- [x] Seat Map with Real-time Locking
- [x] AI Dynamic Pricing
- [x] Recommendations & Trending
- [x] Gamification (Points, Badges, Leaderboard)
- [x] Sentiment Analysis on Feedback
- [x] Fraud Detection Dashboard
- [x] Offline Ticket Caching
- [x] Socket.IO Real-time

## License

MIT
