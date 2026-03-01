const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

<<<<<<< HEAD
// Generate a random 6-digit code
const generate2FACode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
<<<<<<< HEAD
    console.log('📝 Registration attempt:', { name: req.body.name, email: req.body.email });

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    const userExists = await User.findOne({ email });
=======
    const { name, email, password } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });

>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

<<<<<<< HEAD
    const user = await User.create({ name, email, password });

    console.log('✅ User registered successfully:', user._id);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error('❌ Register error:', error);
=======
    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          token: generateToken(user._id)
        }
      });
    }
  } catch (error) {
    console.error('Register error:', error);
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration'
    });
  }
};

<<<<<<< HEAD
// @desc    Login - step 1: verify credentials, return 2FA code
=======
// @desc    Login user
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
<<<<<<< HEAD
    console.log('🔐 Login attempt:', { email: req.body.email });

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email }).select('+password');
    console.log('🔍 User found:', user ? 'Yes' : 'No');
=======
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

<<<<<<< HEAD
    const isMatch = await user.comparePassword(password);
    console.log('🔑 Password match:', isMatch ? 'Yes' : 'No');
=======
    // Check password
    const isMatch = await user.comparePassword(password);
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

<<<<<<< HEAD
    // Generate 2FA code
    const code = generate2FACode();
    const expires = Date.now() + 5 * 60 * 1000; // 5 minutes

    user.twoFactorCode = code;
    user.twoFactorExpires = expires;
    await user.save({ validateBeforeSave: false });

    console.log('🔒 2FA code generated for:', email);

    // Return the code directly (shown on screen)
    res.json({
      success: true,
      requiresTwoFactor: true,
      twoFactorCode: code,
      userId: user._id,
      message: '2FA code generated'
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Login - step 2: verify 2FA code
// @route   POST /api/auth/verify-2fa
// @access  Public
const verifyTwoFactor = async (req, res) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide userId and code'
      });
    }

    const user = await User.findById(userId).select('+twoFactorCode +twoFactorExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if code is expired
    if (!user.twoFactorExpires || Date.now() > user.twoFactorExpires) {
      return res.status(400).json({
        success: false,
        message: '2FA code has expired. Please log in again.'
      });
    }

    // Check if code matches
    if (user.twoFactorCode !== code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid code. Please try again.'
      });
    }

    // Clear 2FA fields
    user.twoFactorCode = undefined;
    user.twoFactorExpires = undefined;
    await user.save({ validateBeforeSave: false });

    console.log('✅ 2FA verified, login complete for:', user.email);

=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      }
    });
<<<<<<< HEAD

  } catch (error) {
    console.error('❌ 2FA verify error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during 2FA verification'
=======
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

<<<<<<< HEAD
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

<<<<<<< HEAD
// @desc    Reset password by email
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email'
      });
    }

    user.password = newPassword;
    await user.save();

    console.log('✅ Password reset for:', email);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset'
    });
  }
};

module.exports = {
  register,
  login,
  verifyTwoFactor,
  getMe,
  resetPassword
};
=======
module.exports = {
  register,
  login,
  getMe
};
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
