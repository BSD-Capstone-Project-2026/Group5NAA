const express = require('express');
const router = express.Router();
<<<<<<< HEAD
const { register, login, verifyTwoFactor, getMe, resetPassword } = require('../controllers/authController');
=======
const { register, login, getMe } = require('../controllers/authController');
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
<<<<<<< HEAD
router.post('/verify-2fa', verifyTwoFactor);
router.get('/me', protect, getMe);
router.post('/reset-password', resetPassword);

module.exports = router;
=======
router.get('/me', protect, getMe);

module.exports = router;
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
