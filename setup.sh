#!/bin/bash

# Study Organizer - Easy Setup Script
# This script will guide you through the setup process

echo "=========================================="
echo "  Study Organizer - Setup Assistant"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "backend/package.json" ]; then
    echo "❌ Error: Please run this script from the study-organizer root directory"
    echo "   Usage: cd study-organizer && bash setup.sh"
    exit 1
fi

echo "✅ Correct directory detected"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi
cd ..
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi
cd ..
echo ""

# Check for MongoDB
echo "🔍 Checking MongoDB status..."
if brew services list | grep -q "mongodb-community.*started"; then
    echo "✅ MongoDB is running locally"
    USE_LOCAL=true
elif command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is installed but not running"
    echo "   Starting MongoDB..."
    brew services start mongodb-community
    sleep 3
    if brew services list | grep -q "mongodb-community.*started"; then
        echo "✅ MongoDB started successfully"
        USE_LOCAL=true
    else
        echo "❌ Failed to start MongoDB"
        USE_LOCAL=false
    fi
else
    echo "⚠️  MongoDB is not installed locally"
    USE_LOCAL=false
fi
echo ""

# Provide instructions based on MongoDB status
if [ "$USE_LOCAL" = false ]; then
    echo "=========================================="
    echo "  MongoDB Setup Required"
    echo "=========================================="
    echo ""
    echo "You have two options:"
    echo ""
    echo "Option 1: Use MongoDB Atlas (Cloud - Recommended) ⭐"
    echo "  1. Go to: https://www.mongodb.com/cloud/atlas/register"
    echo "  2. Sign up for free (M0 tier)"
    echo "  3. Create a cluster (takes 3-5 minutes)"
    echo "  4. Get your connection string"
    echo "  5. Update backend/.env with your connection string:"
    echo "     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/study-organizer"
    echo ""
    echo "Option 2: Install MongoDB Locally"
    echo "  1. Update Command Line Tools:"
    echo "     sudo rm -rf /Library/Developer/CommandLineTools"
    echo "     sudo xcode-select --install"
    echo "  2. Install MongoDB:"
    echo "     brew tap mongodb/brew"
    echo "     brew install mongodb-community"
    echo "  3. Start MongoDB:"
    echo "     brew services start mongodb-community"
    echo ""
    echo "After setting up MongoDB, run this script again."
    echo ""
    exit 0
fi

echo "=========================================="
echo "  Setup Complete! ✅"
echo "=========================================="
echo ""
echo "To start the application:"
echo ""
echo "1. Start the backend (in this terminal):"
echo "   cd backend"
echo "   npm start"
echo ""
echo "2. Start the frontend (in a NEW terminal):"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "3. Open your browser to: http://localhost:3000"
echo ""
echo "📖 For troubleshooting, see: TROUBLESHOOTING.md"
echo ""
