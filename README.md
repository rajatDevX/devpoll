# 🗳️ DevPoll — Real-time Developer Polls

A full-stack MERN app where developers create polls and watch votes update **live** via WebSocket (Socket.io).

## ✨ Features
- 🔐 JWT Authentication (Register / Login)
- 📊 Create polls with up to 6 options
- ⚡ Real-time vote updates (Socket.io)
- 📈 Beautiful bar chart results (Recharts)
- 🏷️ Tag system for filtering
- ⏰ Poll expiry timer
- 📱 Fully responsive dark UI

---

## 🚀 Quick Start

### 1. Clone & Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET in .env
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm run dev
```

### 3. Open http://localhost:5173

---

## 🗂️ Project Structure
```
devpoll/
├── backend/
│   ├── models/         # User, Poll schemas
│   ├── routes/         # auth, polls REST APIs
│   ├── middleware/     # JWT protect
│   ├── socket/         # Real-time vote handler
│   └── server.js       # Express + Socket.io entry
│
└── frontend/
    └── src/
        ├── components/ # Navbar, PollCard
        ├── pages/      # Home, Login, Register, CreatePoll, PollDetail, Dashboard
        ├── context/    # AuthContext (JWT + user state)
        └── hooks/      # useSocket (Socket.io client)
```

---

## 🌐 Deploy (Free)

### Backend → Render.com
1. Push backend to GitHub
2. New Web Service on [render.com](https://render.com)
3. Add environment variables (MONGO_URI, JWT_SECRET, CLIENT_URL)
4. Deploy!

### Frontend → Vercel
1. Push frontend to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Add `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy!

### Database → MongoDB Atlas
1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Whitelist IP `0.0.0.0/0`
3. Copy connection string → paste in backend `.env`

---

## 🛠️ Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router v6 |
| Charts | Recharts |
| Real-time | Socket.io |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Deploy | Vercel + Render + MongoDB Atlas |

---

## 📝 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Polls
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/polls | No | Get all polls |
| GET | /api/polls/:id | No | Get single poll |
| POST | /api/polls | Yes | Create poll |
| DELETE | /api/polls/:id | Yes | Delete own poll |
| GET | /api/polls/user/my | Yes | My polls |

### Socket Events
| Event | Direction | Description |
|---|---|---|
| join_poll | Client→Server | Join poll room |
| vote | Client→Server | Cast a vote |
| vote_update | Server→Client | Updated vote counts |
| vote_success | Server→Client | Vote confirmed |
| vote_error | Server→Client | Vote error |

---

Built with ❤️ — Perfect for LinkedIn portfolio!
