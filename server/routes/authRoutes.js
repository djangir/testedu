const express = require('express');
const { 
  register, 
  login, 
  logout, 
  getMe, 
  changePassword, 
  forgotPassword, 
  resetPassword 
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');

const router = express.Router();

// Public routes
router.post(
  '/register', 
  validateWithJoi(validationSchemas.userSchema), 
  register
);

router.post(
  '/login', 
  validateWithJoi(validationSchemas.loginSchema), 
  login
);

router.post(
  '/forgot-password', 
  forgotPassword
);

router.post(
  '/reset-password/:token', 
  resetPassword
);

// Protected routes (require authentication)
router.use(authenticate);

router.post(
  '/logout', 
  logout
);

router.get(
  '/me', 
  getMe
);

router.put(
  '/change-password', 
  changePassword
);

module.exports = router;