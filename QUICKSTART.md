# Study Organizer - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### Step 2: Start MongoDB

Make sure MongoDB is running on your system:
```bash
# macOS (using Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

Or use MongoDB Atlas (cloud) and update the MONGODB_URI in backend/.env

### Step 3: Configure Environment

The `.env` file is already created in the backend folder. Update if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/study-organizer
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
NODE_ENV=development
```

### Step 4: Start the Servers

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

### Step 5: Use the Application

1. Open browser to `http://localhost:3000`
2. Click "Register here" to create an account
3. Fill in your name, email, and password
4. After registration, you'll be logged in automatically
5. Click "Add Course" to add your first course
6. Fill in course details and click "Add Course"

## 📝 User Stories Implementation

### ✅ User Story 1: Account Creation (janvippatel)
**As a student, I want to create an account so that my study data is saved securely.**

**Features:**
- Registration page with name, email, and password
- Email validation
- Password strength requirement (minimum 6 characters)
- Password confirmation
- Secure password hashing with bcrypt
- JWT token authentication
- Automatic login after registration

**Files:**
- `frontend/src/components/Register.js` - Registration UI
- `backend/controllers/authController.js` - Registration logic
- `backend/models/User.js` - User data model

### ✅ User Story 2: Course Management (bereketmulat)
**As a student, I want to add my courses so I can organize my academic workload.**

**Features:**
- View all courses in a card grid layout
- Add new courses with comprehensive details:
  - Course name and code
  - Instructor name
  - Credit hours
  - Schedule (days of week, start/end time, location)
  - Semester
  - Custom color for visual organization
  - Description/notes
- Edit existing courses
- Delete courses with confirmation
- Empty state when no courses exist
- Course count display

**Files:**
- `frontend/src/components/CourseList.js` - Course display
- `frontend/src/components/CourseForm.js` - Add/Edit form
- `backend/controllers/courseController.js` - CRUD operations
- `backend/models/Course.js` - Course data model

### ✅ User Story 3: System Setup (Developer)
**As a developer, I want to set up frontend, backend, and database so the system is ready.**

**Components:**

**Frontend:**
- React 18 with modern hooks
- React Router v6 for navigation
- Context API for state management
- Axios for API communication
- Responsive design with inline styles

**Backend:**
- Node.js with Express framework
- RESTful API architecture
- JWT authentication middleware
- Input validation
- Error handling
- CORS enabled for cross-origin requests

**Database:**
- MongoDB with Mongoose ODM
- User schema with password hashing
- Course schema with relationships
- Indexes for performance
- Data validation at database level

**Files:**
- `backend/server.js` - Main server configuration
- `backend/config/db.js` - Database connection
- `backend/middleware/auth.js` - JWT verification
- `frontend/src/context/AuthContext.js` - Auth state
- `frontend/src/services/api.js` - API layer

## 🔐 Security Features

1. **Password Security**
   - Passwords hashed with bcrypt (10 salt rounds)
   - Never stored or transmitted in plain text

2. **Authentication**
   - JWT tokens with 30-day expiration
   - Tokens stored in localStorage
   - Automatic token attachment to requests

3. **Authorization**
   - Protected routes require valid tokens
   - Users can only access their own data
   - Course ownership verification

4. **Input Validation**
   - Frontend validation for user experience
   - Backend validation for security
   - Schema-level validation in MongoDB

## 📊 Database Schema

### User Schema
```javascript
{
  name: String (required, max 50 chars),
  email: String (required, unique, validated),
  password: String (required, min 6 chars, hashed),
  createdAt: Date,
  timestamps: true
}
```

### Course Schema
```javascript
{
  userId: ObjectId (reference to User),
  courseName: String (required, max 100 chars),
  courseCode: String (required, max 20 chars),
  instructor: String (max 50 chars),
  credits: Number (0-10),
  schedule: {
    days: Array of Strings,
    startTime: String,
    endTime: String,
    location: String
  },
  semester: String,
  description: String (max 500 chars),
  color: String (hex color),
  createdAt: Date,
  timestamps: true
}
```

## 🔗 API Endpoints

### Authentication Endpoints
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user (protected)
```

### Course Endpoints (All Protected)
```
GET    /api/courses          - Get all user's courses
GET    /api/courses/:id      - Get single course
POST   /api/courses          - Create new course
PUT    /api/courses/:id      - Update course
DELETE /api/courses/:id      - Delete course
```

## 🧪 Testing the Application

### Test User Registration
1. Go to http://localhost:3000/register
2. Enter test data:
   - Name: Test Student
   - Email: test@example.com
   - Password: test123
   - Confirm Password: test123
3. Click "Create Account"
4. Should redirect to courses page

### Test Course Creation
1. Click "Add Course" button
2. Fill in course details:
   - Course Name: Introduction to Computer Science
   - Course Code: CS101
   - Instructor: Dr. Smith
   - Credits: 3
   - Days: Monday, Wednesday, Friday
   - Start Time: 09:00
   - End Time: 10:30
   - Location: Room 101
   - Semester: Fall 2024
3. Click "Add Course"
4. Course should appear in the list

### Test Course Management
- Click "Edit" to modify a course
- Click "Delete" to remove a course (with confirmation)
- Logout and login to verify data persistence

## 🐛 Troubleshooting

### MongoDB Connection Issues
```
Error: connect ECONNREFUSED
```
**Solution:** Make sure MongoDB is running
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB if not running
brew services start mongodb-community  # macOS
sudo systemctl start mongod            # Linux
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process or change the port
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in backend/.env
```

### CORS Issues
If you see CORS errors in browser console:
- Verify backend is running on port 5000
- Check proxy setting in frontend/package.json
- Ensure CORS is enabled in backend/server.js

## 📦 Project Deliverables

All three user stories have been successfully implemented:

✅ **User Story 1** (janvippatel): Secure account creation with registration, login, and JWT authentication

✅ **User Story 2** (bereketmulat): Complete course management system with add, edit, delete, and view functionality

✅ **User Story 3** (Developer): Full-stack system with React frontend, Express backend, and MongoDB database

## 🎯 Next Steps

After getting the application running, you can:

1. **Customize the UI**: Modify colors and styles in the component files
2. **Add Features**: Implement assignments, grades, or calendar view
3. **Deploy**: Deploy to Heroku, Vercel, or your preferred platform
4. **Test**: Write unit and integration tests
5. **Enhance Security**: Add rate limiting, input sanitization, etc.

## 📞 Support

For issues or questions:
- Check the main README.md for detailed documentation
- Review the code comments in each file
- Check MongoDB and Node.js are properly installed
- Verify all environment variables are set correctly

Happy coding! 🎓
