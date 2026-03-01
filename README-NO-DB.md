# Study Organizer - NO DATABASE VERSION

## 🎯 Perfect for Quick Testing!

This version runs **without MongoDB** - it uses an in-memory database that resets when you restart the server. Perfect for testing and demos!

## ✅ Pre-configured Test User

**Email:** `test@gmail.com`  
**Password:** `test123`

You can login immediately with these credentials, or register a new account!

## 🚀 Quick Start (2 Steps)

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### Step 2: Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
cd frontend
npm start
```

That's it! Open http://localhost:3000 and start using the app!

## 📝 How to Use

### Option 1: Use Test User (Immediate)
1. Go to http://localhost:3000
2. Click "Login here"
3. Email: `test@gmail.com`
4. Password: `test123`
5. Start adding courses!

### Option 2: Register New Account
1. Go to http://localhost:3000
2. Fill in the registration form
3. Create your account
4. Start adding courses!

## ⚠️ Important Notes

- **Data is temporary** - All data resets when you restart the backend server
- **No database needed** - Everything runs in memory
- **Perfect for testing** - No setup required!
- **Multiple users** - You can register multiple accounts

## 🔄 When Data Resets

Data resets in these situations:
- Backend server is restarted
- Computer is restarted
- Server crashes

This is expected behavior for in-memory storage!

## 🎓 Features

All features work exactly the same:
- ✅ User registration
- ✅ User login
- ✅ Add courses
- ✅ Edit courses
- ✅ Delete courses
- ✅ View all courses
- ✅ Secure authentication

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Kill processes
lsof -ti:5001 | xargs kill -9
lsof -ti:3000 | xargs kill -9
```

### Backend Won't Start
Make sure you're in the backend folder:
```bash
cd backend
npm install
npm start
```

### Frontend Won't Start
Make sure you're in the frontend folder:
```bash
cd frontend
npm install
npm start
```

## 🎯 Want Persistent Data?

If you need data to persist between restarts, use the MongoDB version:
1. Set up MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas/register
2. Update the `.env` file with your connection string
3. Replace the mock database with the real MongoDB implementation

## 📦 What's Different from MongoDB Version?

**Same:**
- All features work identically
- Same UI
- Same authentication
- Same API endpoints

**Different:**
- Data stored in memory (RAM) instead of database
- Data resets on server restart
- No MongoDB installation needed
- Faster startup time

## 🚀 Perfect For:

- ✅ Quick demos
- ✅ Testing the application
- ✅ Development without database setup
- ✅ Learning React/Node.js
- ✅ Showing the app to others

## 💡 Tips

1. **Backend must run first** - Start backend before frontend
2. **Keep terminals open** - Don't close the terminal windows
3. **Test user available** - Use test@gmail.com / test123 to login immediately
4. **Register works** - You can create new accounts anytime
5. **Data is temporary** - Remember this is for testing only!

---

**Ready to test?** Just run the two npm start commands and you're good to go! 🎉
