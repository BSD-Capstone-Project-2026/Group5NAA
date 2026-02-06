const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseName: {
    type: String,
    required: [true, 'Please provide a course name'],
    trim: true,
    maxlength: [100, 'Course name cannot be more than 100 characters']
  },
  courseCode: {
    type: String,
    required: [true, 'Please provide a course code'],
    trim: true,
    uppercase: true,
    maxlength: [20, 'Course code cannot be more than 20 characters']
  },
  instructor: {
    type: String,
    trim: true,
    maxlength: [50, 'Instructor name cannot be more than 50 characters']
  },
  credits: {
    type: Number,
    min: [0, 'Credits cannot be negative'],
    max: [10, 'Credits cannot be more than 10']
  },
  schedule: {
    days: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }],
    startTime: String,
    endTime: String,
    location: String
  },
  semester: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  color: {
    type: String,
    default: '#3B82F6'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
courseSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Course', courseSchema);
