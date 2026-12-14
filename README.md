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
| Recurring tasks (study sessions, assignments, exams) — daily / weekly / custom, auto-generated, edit, delete, completed history (#158) | ✅ |
| AI flashcards from course notes — generate, edit, save per course, review, delete (#159) | ✅ |
| AI assignment breakdown — smaller tasks with deadlines, edit, save to task list (#160) | ✅ |
| Keep notes for each course (#115) | ✅ |
| Track grades and GPA (#116) | ✅ |
| View study statistics (#117) | ✅ |
| Choose your university for GPA grading scale, or define a custom one (#136) | ✅ |
| Save resource links (textbooks, videos) under a course (#143) | ✅ |
| Study Session timer with background music (#150) | ✅ |
| Exam reminders and study streak with motivational notifications | ✅ |

### Where to find the new features

- **Course notes (#115)** — *Courses* → click **📝 Notes** on a course card. Add / edit / delete notes; they are stored under that course.
- **Grades & GPA (#116)** — sidebar → **🎓 Grades & GPA**. Add a grade per course (percentage like `87`, or a letter like `A-`) and its credits. GPA is credit-weighted on a 4.0 scale and recalculates whenever a grade or its credits change.
- **Weekly session total** — *Study Schedule* → under the weekly grid, "Total study sessions this week" shows how many sessions are in the week you're viewing. It updates when you add, delete or reschedule a session, and changes as you move between weeks.
- **Study statistics (#117)** — *Dashboard* → **📊 Study Statistics**: completed assignments, total study hours, completed sessions, time this week and a per-course breakdown. Study hours come from study sessions marked complete (✓) in *Study Schedule*.

- **University grading scale (#136)** — *My Account* → **University & Grading Scale**. Click the searchable, scrollable dropdown, type to filter, pick your school and the scale is applied immediately: existing grades are re-mapped (percent grades exactly; letter-only grades by letter) and the GPA is recalculated on that school's scale (e.g. 4.0, 4.3, 4.33, 9, 10, 12). Not listed? Choose **Custom — my university isn't listed** and define your own letters, minimum % and points. Schools live in `server/universities.js` — add or correct entries there. Confirm scales against your registrar's current policy.
- **Course links (#143)** — *Courses* → **📝 Notes** on a course → **🔗 Resources**. Paste a URL and press *Add link*. Only `http(s)` links are accepted (invalid ones show an error); the server fetches the page title and favicon (with SSRF protection: public hosts only, redirects re-checked, 5 s timeout) and the link opens in a new tab with `rel="noopener noreferrer"`. If a site can't be reached the hostname is used as the title.
- **Study Session + music (#150)** — sidebar → **🎧 Study Session**. Choose a length, press *Start*, and pick Lo-Fi, Rain, Ocean Waves or Brown Noise in the music widget (soundscapes are synthesised in the browser with the Web Audio API — no audio files). Music stops when you press Stop, leave the screen, cancel the timer, or the timer hits zero. Press play after a user gesture (browsers block autoplay).

**Default grade scale (StudyFlow Standard):** A+ 90–100 (4.0) · A 85–89 (4.0) · A- 80–84 (3.7) · B+ 77–79 (3.3) · B 73–76 (3.0) · B- 70–72 (2.7) · C+ 67–69 (2.3) · C 63–66 (2.0) · C- 60–62 (1.7) · D+ 57–59 (1.3) · D 53–56 (1.0) · D- 50–52 (0.7) · F 0–49 (0.0). Edit `server/gradeUtils.js` to change it.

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

# AI features (flashcards + assignment breakdown)
ANTHROPIC_API_KEY=your_key_from_console.anthropic.com
# AI_MODEL=claude-sonnet-4-6   (optional override)
```

> **No API key?** The app still runs: flashcards and breakdowns fall back to a basic offline
> generator (clearly labelled in the UI). If a key *is* set but the AI call fails, the error is shown to the user.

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
│   ├── routes.assignments.js # /api/assignments/* (CRUD)
│   ├── routes.schedule.js    # /api/schedule/* (study sessions, tips)
│   ├── routes.notes.js       # /api/notes/* (course notes CRUD)
│   ├── routes.grades.js      # /api/grades/* (grades CRUD + GPA summary)
│   ├── routes.stats.js       # /api/stats (study statistics)
│   ├── gradeUtils.js         # Grade scale + GPA maths
│   └── statsUtils.js         # Statistics calculations
├── public/
│   ├── index.html
│   ├── css/main.css
│   └── js/
│       ├── api.js            # All fetch() calls to the backend
│       ├── app.js            # App bootstrap & state
│       ├── auth.js           # Login, register, forgot/reset password
│       ├── account.js        # Profile editing, password change
│       ├── courses.js        # Course CRUD
│       ├── notes.js          # Course detail page + notes CRUD
│       ├── grades.js         # Grades & GPA view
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
| DELETE | `/api/courses/:id` | Delete course + its assignments, notes and grade |

### Assignments
| Method | Route | Description |
|---|---|---|
| GET    | `/api/assignments?courseId=&status=` | Get assignments (filterable) |
| POST   | `/api/assignments` | Create assignment |
| PUT    | `/api/assignments/:id` | Update assignment |
| DELETE | `/api/assignments/:id` | Delete assignment |

### Recurring tasks (`/api/recurring`)
| Method | Route | Description |
|---|---|---|
| GET    | `/api/recurring` | List recurring rules (also generates the next 14 days of tasks) |
| POST   | `/api/recurring` | Create rule `{title, frequency: daily\|weekly\|custom, startDate, endDate?, daysOfWeek?, interval?, unit?}` |
| PUT    | `/api/recurring/:id` | Edit rule; pending future tasks are regenerated |
| DELETE | `/api/recurring/:id` | Delete rule + pending tasks (completed history is kept) |
| GET    | `/api/recurring/occurrences?status=upcoming\|completed` | Generated tasks |
| PUT    | `/api/recurring/occurrences/:id` | Mark complete / incomplete `{completed}` |

### Flashcards & AI
| Method | Route | Description |
|---|---|---|
| POST   | `/api/ai/flashcards` | Generate cards from `{notes, count}` (not saved) |
| POST   | `/api/ai/breakdown`  | Break down `{instructions, dueDate?}` into tasks with deadlines (not saved) |
| GET    | `/api/flashcards?courseId=` | Saved flashcards |
| POST   | `/api/flashcards` | Save `{courseId, cards:[{question, answer}]}` |
| DELETE | `/api/flashcards/:id` | Delete a flashcard |
| POST   | `/api/assignments/bulk` | Save generated tasks to the task list |
### Notes
| Method | Route | Description |
|---|---|---|
| GET    | `/api/notes?courseId=` | Get notes (optionally for one course) |
| POST   | `/api/notes` | Create note `{ courseId, title?, content }` |
| PUT    | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

### Grades
| Method | Route | Description |
|---|---|---|
| GET    | `/api/grades` | Get all grades + `summary` (GPA, graded courses, credits, average %) |
| POST   | `/api/grades` | Add grade `{ courseId, grade, credits? }` — one per course |
| PUT    | `/api/grades/:id` | Update grade and/or credits |
| DELETE | `/api/grades/:id` | Delete grade |

### Statistics
| Method | Route | Description |
|---|---|---|
| GET | `/api/stats?today=YYYY-MM-DD` | Completed assignments, study hours, sessions, per-course study time |

---

## Security Notes

- Passwords are hashed with **bcrypt** (12 rounds) before storage
- JWTs are signed with your `JWT_SECRET` and expire after `JWT_EXPIRES_IN`
- Password reset tokens expire after `RESET_TOKEN_EXPIRES_MINUTES` minutes
- All course/assignment routes verify the JWT and scope data to the authenticated user
- In production: set `NODE_ENV=production`, use HTTPS, and never return `devToken` in the forgot-password response
