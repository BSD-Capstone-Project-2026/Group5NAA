const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/* ══════════════════════════════════
   USER
══════════════════════════════════ */
const userSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 },
  resetToken:        { type: String, default: null },
  resetTokenExpires: { type: Date,   default: null },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password helper
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send password in JSON responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetToken;
  delete obj.resetTokenExpires;
  return obj;
};

/* ══════════════════════════════════
   COURSE
══════════════════════════════════ */
const courseSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name:       { type: String, required: true, trim: true },
  code:       { type: String, trim: true, default: '' },
  instructor: { type: String, trim: true, default: '' },
  color:      { type: String, default: '#7c6af7' },
}, { timestamps: true });

/* ══════════════════════════════════
   ASSIGNMENT
══════════════════════════════════ */
const assignmentSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  title:    { type: String, required: true, trim: true },
  due:      { type: String, required: true },   // stored as YYYY-MM-DD string
  priority: { type: String, enum: ['low','medium','high'], default: 'medium' },
  notes:    { type: String, default: '' },
  done:     { type: Boolean, default: false },
}, { timestamps: true });

<<<<<<< HEAD
/* ══════════════════════════════════
   STUDY SCHEDULE
══════════════════════════════════ */
const studySessionSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  title:       { type: String, required: true, trim: true },
  date:        { type: String, required: true },   // YYYY-MM-DD
  startTime:   { type: String, required: true },   // HH:MM
  endTime:     { type: String, required: true },   // HH:MM
  notes:       { type: String, default: '' },
  completed:   { type: Boolean, default: false },
  originalDate:     { type: String, default: null }, // used when rescheduled
  originalStartTime:{ type: String, default: null },
  originalEndTime:  { type: String, default: null },
}, { timestamps: true });

const User         = mongoose.model('User',          userSchema);
const Course       = mongoose.model('Course',        courseSchema);
const Assignment   = mongoose.model('Assignment',    assignmentSchema);
const StudySession = mongoose.model('StudySession',  studySessionSchema);

module.exports = { User, Course, Assignment, StudySession };
=======
const User       = mongoose.model('User',       userSchema);
const Course     = mongoose.model('Course',     courseSchema);
const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = { User, Course, Assignment };
>>>>>>> 07f531740cf9ef6e7717a7ec32e102f8ffdf4041
