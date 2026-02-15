# 📑 Bookmark Manager

A full-stack bookmark management application where users can sign up, log in, and manage their personal collection of bookmarks with tagging, search, and infinite scroll.

---

## 📸 Features

- **Authentication** — Signup / Login with JWT-based cookie auth
- **Bookmark CRUD** — Add, edit, and delete bookmarks via modal forms
- **Tag Filtering** — Click any tag to filter bookmarks; clear with one click
- **Search** — Real-time client-side search by title or URL
- **Infinite Scroll** — Bookmarks load progressively as you scroll down
- **Dark Mode Toggle** — Sun/Moon button to switch between light and dark themes
- **Theme Selector** — Choose from 14+ DaisyUI themes, persisted in localStorage
- **Seed Bookmarks** — Every new user gets 5 starter bookmarks on signup
- **Validation** — Zod schemas on both frontend and backend
- **Unit Tests** — 12 tests across 2 API endpoints (signup + bookmarks)

---

## 🛠️ Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| **Node.js** | Runtime |
| **Express.js** | HTTP server & routing |
| **MongoDB + Mongoose** | Database & ODM |
| **JSON Web Tokens** | Cookie-based authentication |
| **bcrypt.js** | Password hashing |
| **Zod (v4)** | Request validation |
| **Helmet** | Security headers |
| **Vitest + Supertest** | Unit testing |
| **mongodb-memory-server** | In-memory DB for tests |

### Frontend

| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **Vite** | Build tool & dev server |
| **Tailwind CSS + DaisyUI** | Styling & component library |
| **React Router** | Client-side routing |
| **TanStack React Query** | Server state, caching & infinite queries |
| **React Hook Form + Zod** | Form handling & validation |
| **Zustand** | Global state (theme persistence) |
| **Axios** | HTTP client |
| **Lucide React** | Icons |
| **React Hot Toast** | Notifications |

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18+ installed
- **npm** v9+ installed
- A **MongoDB** instance (local or Atlas)

### 1. Clone the repository

```bash
git clone <repo-url>
cd Figmenta-Test
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5001
JWT_SECRET_KEY=your_random_256bit_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Tip:** Generate a strong JWT secret with: `openssl rand -hex 32`

### 3. Frontend setup

```bash
cd frontend
npm install
```

### 4. Run the application

Open two terminals:

```bash
# Terminal 1 — Backend
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

### 5. Run tests

```bash
cd backend
npm test
```

This runs 12 unit tests across 2 test suites using Vitest with an in-memory MongoDB instance — no external database needed.

---

## 📁 Project Structure

```
Figmenta-Test/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection & seed data
│   │   ├── controllers/     # Auth & bookmark route handlers
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── models/           # Mongoose schemas (User, Bookmark)
│   │   ├── routes/           # Express route definitions
│   │   ├── validations/      # Zod request schemas
│   │   ├── tests/            # Unit tests (Vitest + Supertest)
│   │   └── server.js         # App entry point
│   ├── .env                  # Environment variables (git-ignored)
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Layout, PageLoader, ThemeSelector
│   │   ├── constants/        # Theme list
│   │   ├── hooks/            # React Query hooks (auth mutations)
│   │   ├── lib/              # Axios instance, API functions, Zod schemas
│   │   ├── pages/            # LoginPage, SignUpPage, HomePage
│   │   ├── store/            # Zustand theme store
│   │   ├── App.jsx           # Route guards & Toaster
│   │   └── main.jsx          # Providers (Router, React Query)
│   └── package.json
│
└── README.md
```

---

## 🔐 API Endpoints

### Auth

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new user | No |
| POST | `/api/auth/login` | Log in | No |
| POST | `/api/auth/logout` | Log out | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Bookmarks

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/bookmarks?page=1&limit=10&tag=react` | List bookmarks (paginated) | Yes |
| POST | `/api/bookmarks` | Create a bookmark | Yes |
| PUT | `/api/bookmarks/:id` | Update a bookmark | Yes |
| DELETE | `/api/bookmarks/:id` | Delete a bookmark | Yes |

---

## 🧪 Testing

Unit tests cover two endpoints with 12 test cases total:

**POST /api/auth/signup** (6 tests)
- Creates user and returns 201
- Sets JWT cookie on success
- Rejects duplicate email (400)
- Rejects missing required fields (400)
- Rejects short passwords (400)
- Seeds 5 bookmarks for the new user

**GET /api/bookmarks** (6 tests)
- Returns paginated bookmark list
- Respects `limit` parameter
- Returns correct second page
- Filters by tag
- Returns 401 without authentication
- Ensures user isolation (no cross-user data leakage)

---

## 🤖 AI Tools Used

- **Claude Opus** — Used as an AI coding assistant for planning the architecture, generating boilerplate code, implementing features, writing unit tests, and performing the security audit. All code was reviewed and iterated on collaboratively.

---

## ⏱️ Time Spent

| Phase | Estimated Time |
|---|---|
| Planning & architecture | ~15 min |
| Backend (API, auth, models, validation) | ~30 min |
| Frontend (pages, components, hooks, forms) | ~45 min |
| Security audit & fixes | ~15 min |
| Dark mode, infinite scroll, unit tests | ~20 min |
| **Total** | **~2 hours** |

---

## 📝 Assumptions Made

1. **Cookie-based auth over token headers** — Chose `httpOnly` cookies with `sameSite: strict` for better security against XSS/CSRF. This means the frontend and backend must share the same top-level domain in production.

2. **No email verification** — Signup does not require email confirmation. In a production app, an email verification flow would be added.

3. **Client-side search** — Search filters the currently loaded bookmarks in-memory rather than hitting the backend. This is efficient for typical bookmark collections (< 1000). A server-side search with text indexes would be needed at scale.

4. **Single-user session** — No multi-device session management or token revocation. Logout only clears the cookie on the current browser.

5. **Seed data is static** — Every new user gets the same 5 starter bookmarks (MDN, React docs, Node.js docs, GitHub, Stack Overflow). This is intentional for demo purposes.

6. **No rate limiting** — Auth endpoints do not have rate limiting. In production, a rate limiter (e.g., `express-rate-limit` or Redis-based) should be added to prevent brute-force attacks.

7. **Development-only CORS** — CORS is configured for `localhost:5173` by default. The `CLIENT_URL` env var should be set to the production domain when deploying.

8. **MongoDB Atlas** — The project assumes a MongoDB Atlas connection string. A local MongoDB instance works equally well.
