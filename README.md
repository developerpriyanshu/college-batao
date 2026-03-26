# CollegeBatao 🎓

Find the right college — India's trusted college guidance platform.

## Project Structure

```
CollegeBatao/
├── backend/          # Node.js + Express + MongoDB API
├── frontend/         # React.js user-facing app
└── admin/            # React + Vite admin dashboard
```

## Quick Start

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in your values
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Fill in your values
npm start
```

### Admin
```bash
cd admin
npm install
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `OPENAI_API_KEY` | OpenAI API key for CollegeBot |
| `FRONTEND_URL` | Frontend URL for CORS |
| `JWT_SECRET` | Secret key for JWT tokens (min 32 chars) |

### Frontend (`frontend/.env`)
| Variable | Description |
|----------|-------------|
| `REACT_APP_BACKEND_URL` | Backend API URL |

## API Endpoints

### Users (Auth)
- `POST /api/users/signup` — Register new user
- `POST /api/users/signin` — Logincls
- `GET  /api/users/me` — Get profile *(protected)*
- `PUT  /api/users/me` — Update name *(protected)*

### Colleges
- `GET /api/colleges` — List with filters & pagination
- `GET /api/colleges/:id` — College detail
- `GET /api/colleges/search` — Search colleges
- `GET /api/colleges/featured` — Featured colleges

### Other
- `POST /api/counselling` — Submit counselling lead
- `POST /api/contact` — Submit contact message
- `POST /api/chat` — AI CollegeBot
- `GET  /api/partners` — Partner colleges
- `GET  /health` — Health check
