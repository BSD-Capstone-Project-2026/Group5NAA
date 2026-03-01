const express = require('express');
const router = express.Router();
const { register, login, verifyTwoFactor, getMe, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/verify-2fa', verifyTwoFactor);
router.get('/me', protect, getMe);
router.post('/reset-password', resetPassword);

module.exports = router;