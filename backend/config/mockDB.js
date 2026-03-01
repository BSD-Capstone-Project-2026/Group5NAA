// In-memory database (no MongoDB needed)
// This stores data in memory - resets when server restarts

const users = [];
const courses = [];

// Pre-populate with a test user
const bcrypt = require('bcryptjs');

// Create test user synchronously at startup
const createTestUser = async () => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('test123', salt);
  
  users.push({
    _id: 'test-user-1',
    name: 'Test User',
    email: 'test@gmail.com',
    password: hashedPassword,
    createdAt: new Date()
  });
};

createTestUser();

const db = {
  // User operations
  users: {
    create: async (userData) => {
      const user = {
        _id: `user-${Date.now()}`,
        ...userData,
        createdAt: new Date()
      };
      users.push(user);
      return user;
    },
    
    findByEmail: async (email) => {
      return users.find(u => u.email === email);
    },
    
    findById: async (id) => {
      return users.find(u => u._id === id);
    }
  },
  
  // Course operations
  courses: {
    create: async (courseData) => {
      const course = {
        _id: `course-${Date.now()}`,
        ...courseData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      courses.push(course);
      return course;
    },
    
    findByUserId: async (userId) => {
      return courses.filter(c => c.userId === userId);
    },
    
    findById: async (id) => {
      return courses.find(c => c._id === id);
    },
    
    update: async (id, updateData) => {
      const index = courses.findIndex(c => c._id === id);
      if (index === -1) return null;
      
      courses[index] = {
        ...courses[index],
        ...updateData,
        updatedAt: new Date()
      };
      return courses[index];
    },
    
    delete: async (id) => {
      const index = courses.findIndex(c => c._id === id);
      if (index === -1) return null;
      
      const deleted = courses[index];
      courses.splice(index, 1);
      return deleted;
    }
  }
};

module.exports = db;
