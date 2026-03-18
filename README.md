# StudyFlow — Student Planner

Full-stack student planner built with **Node.js + Express + MongoDB (Mongoose)**.

---

## Features

| User Story | Status |
|---|---|
| Create account (data saved securely in MongoDB) | ✅ |
| Log in / Log out | ✅ |
| Forgot password & reset password with token | ✅ |
| Add / edit / delete courses | ✅ |
| Add assignments with due dates | ✅ |
| Dashboard with stats and upcoming deadlines | ✅ |
| Group assignments by course or status | ✅ |
| Filter assignments by course and status | ✅ |
| My Account — edit profile, change password | ✅ |

---

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: MongoDB via Mongoose
- **Auth**: JWT (jsonwebtoken) + bcryptjs password hashing
- **Frontend**: Vanilla JS, HTML, CSS (no framework needed)

---

## Setup

### 1. Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) — local or [Atlas (free)](https://www.mongodb.com/atlas)

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```
# Local MongoDB
MONGO_URI=mongodb://localhost:27017/studyflow

# OR MongoDB Atlas
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/studyflow

JWT_SECRET=replace_with_a_long_random_string
PORT=3000
JWT_EXPIRES_IN=7d
RESET_TOKEN_EXPIRES_MINUTES=15
```

### 4. Start the server

```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

### 5. Open the app

Visit **http://localhost:3000** in your browser.

---

## Project Structure

```
studyflow/
├── server/
│   ├── index.js              # Express app entry point
│   ├── db.js                 # MongoDB connection
│   ├── models.js             # Mongoose models (User, Course, Assignment)
│   ├── middleware.js         # JWT auth middleware
│   ├── routes.auth.js        # /api/auth/* (register, login, reset, profile)
│   ├── routes.courses.js     # /api/courses/* (CRUD)
│   └── routes.assignments.js # /api/assignments/* (CRUD)
├── public/
│   ├── index.html
│   ├── css/main.css
│   └── js/
│       ├── api.js            # All fetch() calls to the backend
│       ├── app.js            # App bootstrap & state
│       ├── auth.js           # Login, register, forgot/reset password
│       ├── account.js        # Profile editing, password change
│       ├── courses.js        # Course CRUD
│       ├── assignments.js    # Assignment CRUD & grouping
│       ├── dashboard.js      # Dashboard rendering
│       └── ui.js             # UI helpers, toasts, modals
├── .env.example
├── package.json
└── README.md
```

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Sign in, returns JWT |
| GET  | `/api/auth/me` | ✅ | Get current user |
| PUT  | `/api/auth/profile` | ✅ | Update name/email |
| PUT  | `/api/auth/change-password` | ✅ | Change password |
| POST | `/api/auth/forgot-password` | — | Generate reset token |
| POST | `/api/auth/reset-password` | — | Reset with token |

### Courses
| Method | Route | Description |
|---|---|---|
| GET    | `/api/courses` | Get all user's courses |
| POST   | `/api/courses` | Create course |
| PUT    | `/api/courses/:id` | Update course |
| DELETE | `/api/courses/:id` | Delete course + its assignments |

### Assignments
| Method | Route | Description |
|---|---|---|
| GET    | `/api/assignments?courseId=&status=` | Get assignments (filterable) |
| POST   | `/api/assignments` | Create assignment |
| PUT    | `/api/assignments/:id` | Update assignment |
| DELETE | `/api/assignments/:id` | Delete assignment |

---

## Security Notes

- Passwords are hashed with **bcrypt** (12 rounds) before storage
- JWTs are signed with your `JWT_SECRET` and expire after `JWT_EXPIRES_IN`
- Password reset tokens expire after `RESET_TOKEN_EXPIRES_MINUTES` minutes
- All course/assignment routes verify the JWT and scope data to the authenticated user
- In production: set `NODE_ENV=production`, use HTTPS, and never return `devToken` in the forgot-password response
