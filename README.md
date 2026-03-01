# Study Organizer Application

A full-stack web application for students to manage their academic courses and workload. Built with React, Node.js, Express, and MongoDB.

## Features

### User Story 1: Student Account Creation (janvippatel)
- Secure user registration with email and password
- Password hashing using bcrypt
- JWT-based authentication
- Protected routes requiring authentication
- User data stored securely in MongoDB

### User Story 2: Course Management (bereketmulat)
- Add new courses with detailed information
- Edit existing courses
- Delete courses
- View all courses in a grid layout
- Course information includes:
  - Course name and code
  - Instructor
  - Credits
  - Schedule (days, time, location)
  - Semester
  - Custom color coding
  - Description

### User Story 3: System Setup (Developer Setup)
- **Frontend**: React application with modern UI
- **Backend**: Node.js/Express REST API
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens
- **Security**: Password hashing, protected routes
- **API Structure**: RESTful endpoints

## Tech Stack

### Frontend
- React 18
- React Router v6
- Axios for API calls
- Modern CSS with inline styles

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Bcrypt for password hashing
- CORS enabled

## Project Structure

```
study-organizer/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   └── courseController.js   # Course CRUD operations
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Course.js             # Course schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   └── courseRoutes.js       # Course endpoints
│   ├── .env.example              # Environment variables template
│   ├── package.json
│   └── server.js                 # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Register.js       # Registration form
    │   │   ├── Login.js          # Login form
    │   │   ├── CourseList.js     # Display courses
    │   │   ├── CourseForm.js     # Add/Edit course form
    │   │   └── PrivateRoute.js   # Route protection
    │   ├── context/
    │   │   └── AuthContext.js    # Auth state management
    │   ├── services/
    │   │   └── api.js            # API service layer
    │   ├── App.js                # Main app component
    │   ├── index.js              # Entry point
    │   └── index.css             # Global styles
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local) OR MongoDB Atlas account (cloud - recommended)
- npm or yarn

### Quick Setup (3 Steps)

#### Step 1: Install Dependencies

```bash
# Clone or extract the project
cd study-organizer

# Run the automated setup script (recommended)
bash setup.sh

# OR install manually:
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

#### Step 2: Setup MongoDB

**Option A: MongoDB Atlas (Recommended - 5 minutes) ⭐**

This is the easiest way to get started:

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for free (use Google/GitHub for faster signup)
3. Create a FREE M0 cluster:
   - Choose AWS
   - Select a region near you
   - Click "Create Deployment"
4. Create a database user:
   - Username: `admin`
   - Password: `admin123` (or your choice)
   - Click "Create Database User"
5. Whitelist your IP:
   - Click "Add My Current IP Address"
   - Click "Finish and Close"
6. Get connection string:
   - Click "Connect" → "Drivers"
   - Copy the connection string
7. Update `backend/.env`:
```env
PORT=5001
MONGODB_URI=mongodb+srv://admin:admin123@cluster0.xxxxx.mongodb.net/study-organizer?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
NODE_ENV=development
```

**Option B: Local MongoDB**

1. Update Command Line Tools (if needed):
```bash
sudo rm -rf /Library/Developer/CommandLineTools
sudo xcode-select --install
```

2. Install MongoDB:
```bash
brew tap mongodb/brew
brew install mongodb-community
```

3. Start MongoDB:
```bash
brew services start mongodb-community
```

4. Verify it's running:
```bash
brew services list | grep mongodb
```

The default `.env` file is already configured for local MongoDB on port 27017.

#### Step 3: Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

The application will open at `http://localhost:3000`

### Troubleshooting

If you encounter issues, see the detailed **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** guide.

Common fixes:
- Port already in use: `lsof -ti:5001 | xargs kill -9`
- MongoDB not connected: Use MongoDB Atlas (easier)
- Registration fails: Check MongoDB connection in backend terminal

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/study-organizer
JWT_SECRET=your_secure_jwt_secret_key_here
NODE_ENV=development
```

5. Start MongoDB (if running locally):
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

6. Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Courses
- `GET /api/courses` - Get all user's courses (protected)
- `GET /api/courses/:id` - Get single course (protected)
- `POST /api/courses` - Create new course (protected)
- `PUT /api/courses/:id` - Update course (protected)
- `DELETE /api/courses/:id` - Delete course (protected)

## Usage

1. **Register**: Create a new account with name, email, and password
2. **Login**: Sign in with your credentials
3. **Add Courses**: Click "Add Course" and fill in course details
4. **Manage Courses**: Edit or delete existing courses
5. **View Dashboard**: See all your courses organized in cards

## Security Features

- Passwords are hashed using bcrypt before storage
- JWT tokens for stateless authentication
- Protected API routes require valid tokens
- User-specific data isolation
- Input validation on both frontend and backend

## Development Team

- **bereketmulat**: Course management feature
- **janvippatel**: User authentication and account management
- **Developer**: System architecture and setup

## Future Enhancements

- Assignment tracking
- Grade management
- Calendar view
- Notifications
- Study schedule planner
- File uploads
- Mobile app

## License

MIT License
