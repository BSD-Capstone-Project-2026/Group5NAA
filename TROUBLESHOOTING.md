# TROUBLESHOOTING GUIDE - Study Organizer

## Current Issues Fixed

✅ **Port 5000 conflict** - Changed to port 5001
✅ **MongoDB deprecation warnings** - Removed deprecated options
✅ **Frontend/Backend connection** - Updated proxy to port 5001

## Quick Fix Steps

### Option 1: Use MongoDB Atlas (RECOMMENDED - 5 minutes setup)

This is the easiest and fastest way to get your app working:

1. **Sign up for MongoDB Atlas** (Free Forever)
   - Go to: https://www.mongodb.com/cloud/atlas/register
   - Sign up with Google or GitHub for faster registration
   
2. **Create a Free Cluster**
   - Click "Create" 
   - Choose "M0 FREE" tier
   - Select AWS and a region near you
   - Click "Create Deployment"
   - Wait 3-5 minutes for cluster creation

3. **Create Database User**
   - Username: `admin`
   - Password: `admin123` (or your choice - remember it!)
   - Click "Create Database User"

4. **Whitelist Your IP**
   - Click "Add My Current IP Address"
   - Or add `0.0.0.0/0` to allow all IPs (for development only)
   - Click "Finish and Close"

5. **Get Connection String**
   - Click "Connect" button
   - Choose "Drivers"
   - Copy the connection string (looks like):
     ```
     mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```

6. **Update Your .env File**
   ```bash
   cd backend
   nano .env
   ```
   
   Replace with:
   ```
   PORT=5001
   MONGODB_URI=mongodb+srv://admin:admin123@cluster0.xxxxx.mongodb.net/study-organizer?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
   NODE_ENV=development
   ```
   
   **IMPORTANT:** Replace `<password>` with your actual password and use YOUR connection string!

7. **Start Your Backend**
   ```bash
   npm start
   ```
   
   You should see:
   ```
   Server running in development mode on port 5001
   MongoDB connected successfully
   ```

8. **Start Your Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm start
   ```

9. **Test the Application**
   - Open browser to `http://localhost:3000`
   - Try registering a new account
   - Should work perfectly!

---

### Option 2: Install MongoDB Locally

Only do this if you prefer local development:

1. **Update Command Line Tools** (if not done already)
   ```bash
   sudo rm -rf /Library/Developer/CommandLineTools
   sudo xcode-select --install
   ```
   Wait for the popup and complete installation (5-10 minutes)

2. **Install MongoDB**
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   ```

3. **Start MongoDB**
   ```bash
   brew services start mongodb-community
   ```

4. **Verify MongoDB is Running**
   ```bash
   brew services list | grep mongodb
   ```
   Should show: `mongodb-community started`

5. **Start Your Backend**
   ```bash
   cd backend
   npm start
   ```

---

## Common Errors and Solutions

### Error: "Registration failed" or "Login failed"

**Cause:** MongoDB is not connected

**Solution:** 
- Check backend terminal for errors
- If you see "MongoDB connection error", MongoDB is not running
- Use MongoDB Atlas (Option 1 above) or start local MongoDB

### Error: "EADDRINUSE: address already in use :::5001"

**Cause:** Port 5001 is already in use

**Solution:**
```bash
# Kill the process using port 5001
lsof -ti:5001 | xargs kill -9

# Or change to a different port in .env
PORT=5002
```
Then also update `frontend/package.json` proxy to match

### Error: "Network Error" in browser console

**Cause:** Backend is not running or wrong port

**Solution:**
1. Make sure backend is running: `cd backend && npm start`
2. Check backend is on port 5001
3. Check frontend proxy in `package.json` is `http://localhost:5001`
4. Restart frontend after changing proxy

### Error: MongoDB deprecation warnings

**Cause:** Old connection options in db.js

**Solution:** Already fixed in this version! The new `db.js` doesn't use deprecated options.

### Frontend won't start - "Port 3000 is already in use"

**Solution:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or set a different port
PORT=3001 npm start
```

---

## Testing Checklist

After setup, test these features:

1. ✅ Backend starts without errors
2. ✅ "MongoDB connected successfully" message appears
3. ✅ Frontend loads at http://localhost:3000
4. ✅ Can navigate to Register page
5. ✅ Can create a new account
6. ✅ Automatically redirected to courses page after registration
7. ✅ Can add a new course
8. ✅ Course appears in the list
9. ✅ Can edit a course
10. ✅ Can delete a course
11. ✅ Can logout and login again
12. ✅ Data persists after logout/login

---

## Quick Commands Reference

```bash
# Backend
cd backend
npm install          # Install dependencies (first time only)
npm start           # Start server

# Frontend (in new terminal)
cd frontend
npm install          # Install dependencies (first time only)
npm start           # Start React app

# MongoDB (local)
brew services start mongodb-community    # Start
brew services stop mongodb-community     # Stop
brew services restart mongodb-community  # Restart

# Check what's running
lsof -i :5001       # Check backend port
lsof -i :3000       # Check frontend port
lsof -i :27017      # Check MongoDB port

# Kill processes
lsof -ti:5001 | xargs kill -9   # Kill backend
lsof -ti:3000 | xargs kill -9   # Kill frontend
```

---

## Environment Variables Explained

```env
PORT=5001
# The port your backend server runs on
# Frontend proxy must match this

MONGODB_URI=mongodb://localhost:27017/study-organizer
# Connection string to your database
# Local: mongodb://localhost:27017/study-organizer
# Atlas: mongodb+srv://user:pass@cluster.mongodb.net/study-organizer

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
# Secret key for JWT token generation
# Change this in production!

NODE_ENV=development
# Environment mode: development or production
```

---

## Still Having Issues?

1. **Check backend terminal** - All errors appear here
2. **Check browser console** (F12) - Frontend errors appear here
3. **Verify MongoDB connection** - Most common issue
4. **Check ports** - Make sure 5001 and 3000 are free
5. **Restart everything** - Sometimes a fresh start helps

### Fresh Start Commands
```bash
# Kill all processes
lsof -ti:5001 | xargs kill -9
lsof -ti:3000 | xargs kill -9

# Start backend
cd backend
npm start

# Start frontend (new terminal)
cd frontend  
npm start
```

---

## Why MongoDB Atlas is Recommended

✅ **No installation required** - Works immediately
✅ **Free forever** - M0 tier is completely free
✅ **Cloud-based** - Access from anywhere
✅ **Automatic backups** - Built-in data protection
✅ **Better security** - Managed by MongoDB experts
✅ **No maintenance** - No updates or patches needed
✅ **Scales easily** - Can upgrade if needed later

---

## Success Indicators

When everything is working correctly, you should see:

**Backend Terminal:**
```
Server running in development mode on port 5001
MongoDB connected successfully
```

**Frontend Terminal:**
```
webpack compiled successfully
```

**Browser:**
- App loads at http://localhost:3000
- No errors in console (F12)
- Can register and login
- Can add/edit/delete courses

---

## Contact & Support

If you're still stuck after following this guide:
1. Check the error messages in backend terminal
2. Check browser console (F12) for frontend errors
3. Make sure MongoDB is connected (most common issue)
4. Try MongoDB Atlas if local MongoDB isn't working

Good luck! 🚀
