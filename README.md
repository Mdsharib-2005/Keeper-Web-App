# 🗒️ Keeper Backend API

Production-ready REST API for the Keeper App built with **Node.js**, **Express.js**, and **PostgreSQL**.

---

## 📁 Project Structure

```
keeper-backend/
├── src/
│   ├── config/
│   │   └── db.js               # PostgreSQL connection pool
│   ├── models/
│   │   ├── user.model.js        # User DB operations
│   │   └── note.model.js        # Note DB operations
│   ├── controllers/
│   │   ├── auth.controller.js   # Register / Login / Me
│   │   └── note.controller.js   # CRUD for Notes
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── note.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js   # JWT protect
│   │   ├── error.middleware.js  # Centralized error handler
│   │   └── validate.middleware.js # Input validation
│   ├── app.js                   # Express app setup
│   └── server.js                # Entry point
├── migrations/
│   └── init.sql                 # Database schema
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Prerequisites

- **Node.js** v18+
- **PostgreSQL** v14+
- **npm** v9+

---

## 🚀 Setup Instructions

### 1. Navigate to the backend folder

```bash
cd keeper-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/keeper_db
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### 4. Create the PostgreSQL database

```bash
# Open psql and create the database
psql -U postgres -c "CREATE DATABASE keeper_db;"
```

### 5. Run the SQL migration

```bash
psql -U postgres -d keeper_db -f migrations/init.sql
```

Or on Windows using the full path:
```bash
psql postgresql://postgres:yourpassword@localhost:5432/keeper_db -f migrations/init.sql
```

### 6. Start the development server

```bash
npm run dev
```

The API will be live at: **http://localhost:5000**

---

## 🌐 API Endpoints

### Health Check
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/health` | None |

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Register new user |
| POST | `/api/auth/login` | None | Login & get token |
| GET | `/api/auth/me` | Bearer | Get current user |

### Notes (all require Bearer token)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notes` | Bearer | Get all notes (paginated) |
| POST | `/api/notes` | Bearer | Create a note |
| GET | `/api/notes/:id` | Bearer | Get one note |
| PUT | `/api/notes/:id` | Bearer | Update a note |
| DELETE | `/api/notes/:id` | Bearer | Delete a note |

#### Query Parameters for `GET /api/notes`:
| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `page` | number | `?page=1` | Page number (default: 1) |
| `limit` | number | `?limit=10` | Items per page (default: 10) |
| `pinned` | boolean | `?pinned=true` | Filter pinned notes |
| `archived` | boolean | `?archived=true` | Filter archived notes |

---

## 🧪 Example curl Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"secret123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"secret123"}'
```

### Get Current User
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create a Note
```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Shopping List","content":"Milk, Eggs, Bread","color":"#fff9c4"}'
```

### Get All Notes (with pagination)
```bash
curl "http://localhost:5000/api/notes?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Pinned Notes
```bash
curl "http://localhost:5000/api/notes?pinned=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update a Note
```bash
curl -X PUT http://localhost:5000/api/notes/NOTE_UUID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Updated Title","is_pinned":true}'
```

### Delete a Note
```bash
curl -X DELETE http://localhost:5000/api/notes/NOTE_UUID_HERE \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🔐 Authentication Flow

1. **Register** → Receive `token` (JWT)
2. **Login** → Receive `token` (JWT)
3. Include token in every protected request:
   ```
   Authorization: Bearer <token>
   ```

---

## 🔗 Connecting the React Frontend

In your frontend, set up an API utility like this:

```javascript
// src/api/axios.js
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// Attach JWT token from localStorage automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export default API;
```

---

## 🛡️ Security Features

- ✅ Passwords hashed with **bcrypt** (12 rounds)
- ✅ JWT tokens with **7-day expiry**
- ✅ **Parameterized queries** (SQL injection prevention)
- ✅ Password field **never returned** in API responses
- ✅ Notes are **user-scoped** (users can only access their own notes)
- ✅ **CORS** configured for specific origin
- ✅ Request body size limited to **10kb**
- ✅ **Graceful shutdown** on SIGTERM/SIGINT
- ✅ PostgreSQL **connection pooling** (max 20 connections)
- ✅ Centralized error handler with **PostgreSQL error code mapping**
