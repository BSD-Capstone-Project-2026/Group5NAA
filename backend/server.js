const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
<<<<<<< HEAD
const mongoose = require('mongoose');
=======
const connectDB = require('./config/db');
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');

// Load environment variables
dotenv.config();

<<<<<<< HEAD
=======
// Connect to database
connectDB();

>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

<<<<<<< HEAD
// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas!'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);

// Root route
app.get('/', (req, res) => {
<<<<<<< HEAD
  res.json({ message: 'Study Organizer API', version: '1.0.0' });
=======
  res.json({
    message: 'Study Organizer API',
    version: '1.0.0'
  });
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

<<<<<<< HEAD
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
=======
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
