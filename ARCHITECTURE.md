# Study Organizer - System Architecture

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT TIER                          │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              React Frontend (Port 3000)             │    │
│  │                                                     │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐│    │
│  │  │  Components  │  │   Context    │  │ Services ││    │
│  │  │              │  │              │  │          ││    │
│  │  │ - Register   │  │ - AuthContext│  │ - API    ││    │
│  │  │ - Login      │  │              │  │          ││    │
│  │  │ - CourseList │  │              │  │          ││    │
│  │  │ - CourseForm │  │              │  │          ││    │
│  │  └──────────────┘  └──────────────┘  └──────────┘│    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/HTTPS (Axios)
                              │ JSON Data + JWT Token
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       APPLICATION TIER                       │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │          Node.js + Express API (Port 5000)          │    │
│  │                                                     │    │
│  │  ┌──────────┐  ┌────────────┐  ┌───────────────┐ │    │
│  │  │  Routes  │  │Controllers │  │  Middleware   │ │    │
│  │  │          │  │            │  │               │ │    │
│  │  │ - Auth   │─▶│ - Auth     │  │ - JWT Auth    │ │    │
│  │  │ - Course │─▶│ - Course   │  │ - Error       │ │    │
│  │  │          │  │            │  │   Handling    │ │    │
│  │  └──────────┘  └────────────┘  └───────────────┘ │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Mongoose ODM
                              │ BSON Documents
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         DATA TIER                            │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         MongoDB Database (Port 27017)               │    │
│  │                                                     │    │
│  │  ┌─────────────┐         ┌──────────────┐         │    │
│  │  │ Users       │         │   Courses    │         │    │
│  │  │ Collection  │         │  Collection  │         │    │
│  │  │             │         │              │         │    │
│  │  │ - _id       │         │ - _id        │         │    │
│  │  │ - name      │    ┌───▶│ - userId     │         │    │
│  │  │ - email     │────┘    │ - courseName │         │    │
│  │  │ - password  │         │ - courseCode │         │    │
│  │  │ - createdAt │         │ - schedule   │         │    │
│  │  └─────────────┘         │ - ...        │         │    │
│  │                          └──────────────┘         │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### User Registration Flow

```
┌────────┐                                                   ┌──────────┐
│ User   │                                                   │ Database │
└───┬────┘                                                   └────┬─────┘
    │                                                             │
    │ 1. Fill registration form                                  │
    │    (name, email, password)                                 │
    ▼                                                             │
┌───────────┐                                                    │
│ Register  │                                                    │
│ Component │                                                    │
└─────┬─────┘                                                    │
      │                                                          │
      │ 2. POST /api/auth/register                              │
      │    { name, email, password }                            │
      ▼                                                          │
┌──────────────┐                                                │
│ Auth         │                                                │
│ Controller   │                                                │
└──────┬───────┘                                                │
       │                                                         │
       │ 3. Validate input                                      │
       │ 4. Check if email exists ─────────────────────────────▶│
       │                                                         │
       │◀────────────────────────────────────────────────────────│
       │ 5. Email check result                                  │
       │                                                         │
       │ 6. Hash password (bcrypt)                              │
       │                                                         │
       │ 7. Save user to DB ────────────────────────────────────▶│
       │                                                         │
       │◀────────────────────────────────────────────────────────│
       │ 8. User saved                                          │
       │                                                         │
       │ 9. Generate JWT token                                  │
       │                                                         │
       ▼                                                         │
┌──────────────┐                                                │
│ Response:    │                                                │
│ { success,   │                                                │
│   data: {    │                                                │
│     user,    │                                                │
│     token    │                                                │
│   }          │                                                │
│ }            │                                                │
└──────┬───────┘                                                │
       │                                                         │
       │ 10. Store token in localStorage                        │
       │ 11. Update AuthContext                                 │
       │ 12. Redirect to /courses                               │
       ▼                                                         │
```

### Course Creation Flow

```
┌────────┐                                                   ┌──────────┐
│ User   │                                                   │ Database │
└───┬────┘                                                   └────┬─────┘
    │                                                             │
    │ 1. Click "Add Course"                                      │
    ▼                                                             │
┌───────────┐                                                    │
│ CourseForm│                                                    │
│ Component │                                                    │
└─────┬─────┘                                                    │
      │                                                          │
      │ 2. Fill course details                                  │
      │ 3. Submit form                                          │
      │                                                          │
      │ 4. POST /api/courses                                    │
      │    Headers: { Authorization: Bearer <token> }           │
      │    Body: { courseName, courseCode, ... }                │
      ▼                                                          │
┌──────────────┐                                                │
│ Auth         │                                                │
│ Middleware   │                                                │
└──────┬───────┘                                                │
       │                                                         │
       │ 5. Verify JWT token                                    │
       │ 6. Extract userId from token                           │
       │                                                         │
       ▼                                                         │
┌──────────────┐                                                │
│ Course       │                                                │
│ Controller   │                                                │
└──────┬───────┘                                                │
       │                                                         │
       │ 7. Validate course data                                │
       │ 8. Add userId to course data                           │
       │                                                         │
       │ 9. Save course to DB ──────────────────────────────────▶│
       │                                                         │
       │◀────────────────────────────────────────────────────────│
       │ 10. Course saved with _id                              │
       │                                                         │
       ▼                                                         │
┌──────────────┐                                                │
│ Response:    │                                                │
│ { success,   │                                                │
│   data:      │                                                │
│     course   │                                                │
│ }            │                                                │
└──────┬───────┘                                                │
       │                                                         │
       │ 11. Update UI with new course                          │
       │ 12. Close form modal                                   │
       ▼                                                         │
```

## Component Hierarchy

```
App
├── AuthProvider (Context)
│   └── Router
│       ├── Login
│       ├── Register
│       └── PrivateRoute
│           └── CourseList
│               └── CourseForm (Modal)
```

## API Request/Response Examples

### Register User

**Request:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Create Course

**Request:**
```http
POST /api/courses
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "courseName": "Data Structures",
  "courseCode": "CS201",
  "instructor": "Dr. Smith",
  "credits": 3,
  "schedule": {
    "days": ["Monday", "Wednesday", "Friday"],
    "startTime": "10:00",
    "endTime": "11:30",
    "location": "Room 305"
  },
  "semester": "Fall 2024",
  "description": "Introduction to fundamental data structures",
  "color": "#3B82F6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "courseName": "Data Structures",
    "courseCode": "CS201",
    "instructor": "Dr. Smith",
    "credits": 3,
    "schedule": {
      "days": ["Monday", "Wednesday", "Friday"],
      "startTime": "10:00",
      "endTime": "11:30",
      "location": "Room 305"
    },
    "semester": "Fall 2024",
    "description": "Introduction to fundamental data structures",
    "color": "#3B82F6",
    "createdAt": "2024-02-02T10:30:00.000Z",
    "updatedAt": "2024-02-02T10:30:00.000Z"
  }
}
```

## Security Architecture

### Authentication Flow

```
1. User Registration/Login
   ↓
2. Server validates credentials
   ↓
3. Server generates JWT token
   - Payload: { id: userId }
   - Secret: JWT_SECRET from .env
   - Expiry: 30 days
   ↓
4. Token sent to client
   ↓
5. Client stores token in localStorage
   ↓
6. Client includes token in Authorization header
   for protected requests
   ↓
7. Server middleware verifies token
   ↓
8. If valid, request continues to controller
   If invalid, return 401 Unauthorized
```

### Password Security

```
User Input Password
   ↓
Frontend Validation
   ↓
Sent to Backend (HTTPS)
   ↓
bcrypt.hash(password, 10)
   ↓
Hashed Password stored in MongoDB
   (Original password never stored)
```

## Database Indexes

### User Collection
- `email`: Unique index for fast lookups and uniqueness
- `_id`: Default index

### Course Collection
- `userId, createdAt`: Compound index for efficient user course queries
- `_id`: Default index

## Technology Stack Details

### Frontend Stack
- **React 18.2.0**: UI library
- **React Router DOM 6.20.0**: Client-side routing
- **Axios 1.6.2**: HTTP client
- **Context API**: State management

### Backend Stack
- **Node.js**: JavaScript runtime
- **Express 4.18.2**: Web framework
- **Mongoose 8.0.0**: MongoDB ODM
- **jsonwebtoken 9.0.2**: JWT creation/verification
- **bcryptjs 2.4.3**: Password hashing
- **cors 2.8.5**: Cross-origin resource sharing
- **dotenv 16.3.1**: Environment variables

### Database
- **MongoDB**: NoSQL document database
- **Collections**: Users, Courses

## Scalability Considerations

### Current Architecture
- Single server deployment
- Direct MongoDB connection
- Session-less (JWT) authentication

### Future Enhancements
1. **Load Balancing**: Add multiple backend instances
2. **Database Replication**: MongoDB replica sets
3. **Caching**: Redis for session/data caching
4. **CDN**: Serve static frontend assets
5. **Microservices**: Separate auth and course services
6. **API Gateway**: Central entry point
7. **Message Queue**: For async operations
8. **Monitoring**: Application performance monitoring

## Deployment Architecture

### Development Environment
```
Frontend: localhost:3000
Backend: localhost:5000
Database: localhost:27017
```

### Production Recommendations
```
Frontend: Vercel/Netlify
Backend: Heroku/AWS/DigitalOcean
Database: MongoDB Atlas (Cloud)
```

## File Organization

```
study-organizer/
├── backend/                 # Server-side code
│   ├── config/             # Configuration files
│   ├── controllers/        # Business logic
│   ├── middleware/         # Express middleware
│   ├── models/             # Database schemas
│   ├── routes/             # API routes
│   └── server.js           # Entry point
│
└── frontend/               # Client-side code
    ├── public/             # Static files
    └── src/
        ├── components/     # React components
        ├── context/        # State management
        ├── services/       # API services
        └── index.js        # Entry point
```
