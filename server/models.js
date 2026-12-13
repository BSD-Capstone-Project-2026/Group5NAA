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
  type:     { type: String, enum: ['assignment','exam'], default: 'assignment' },
  notes:    { type: String, default: '' },
  done:     { type: Boolean, default: false },
}, { timestamps: true });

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


/* ══════════════════════════════════
   RECURRING TASKS  (#158)
══════════════════════════════════ */
const recurringTaskSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  title:      { type: String, required: true, trim: true },
  type:       { type: String, enum: ['study', 'assignment', 'exam'], default: 'study' },
  notes:      { type: String, default: '' },
  frequency:  { type: String, enum: ['daily', 'weekly', 'custom'], required: true },
  interval:   { type: Number, default: 1, min: 1, max: 365 },        // custom: every N units
  unit:       { type: String, enum: ['days', 'weeks'], default: 'days' }, // custom only
  daysOfWeek: { type: [Number], default: [] },                       // 0=Sun … 6=Sat (weekly / custom-weeks)
  startDate:  { type: String, required: true },                      // YYYY-MM-DD
  endDate:    { type: String, default: null },                       // optional YYYY-MM-DD
}, { timestamps: true });

// One generated instance of a recurring task on a specific date.
// Title/courseId are snapshotted so completed history survives edits/deletes of the rule.
const taskOccurrenceSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  recurringId: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringTask', default: null, index: true },
  courseId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  title:       { type: String, required: true },
  type:        { type: String, enum: ['study', 'assignment', 'exam'], default: 'study' },
  notes:       { type: String, default: '' },
  date:        { type: String, required: true },                     // YYYY-MM-DD
  completed:   { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
}, { timestamps: true });
taskOccurrenceSchema.index({ recurringId: 1, date: 1 }, { unique: true, partialFilterExpression: { recurringId: { $type: 'objectId' } } });

/* ══════════════════════════════════
   FLASHCARDS  (#159)
══════════════════════════════════ */
const flashcardSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  question: { type: String, required: true, trim: true },
  answer:   { type: String, required: true, trim: true },
}, { timestamps: true });

const RecurringTask  = mongoose.model('RecurringTask',  recurringTaskSchema);
const TaskOccurrence = mongoose.model('TaskOccurrence', taskOccurrenceSchema);
const Flashcard      = mongoose.model('Flashcard',      flashcardSchema);

const User         = mongoose.model('User',          userSchema);
const Course       = mongoose.model('Course',        courseSchema);
const Assignment   = mongoose.model('Assignment',    assignmentSchema);
const StudySession = mongoose.model('StudySession',  studySessionSchema);

module.exports = { User, Course, Assignment, StudySession, RecurringTask, TaskOccurrence, Flashcard };
