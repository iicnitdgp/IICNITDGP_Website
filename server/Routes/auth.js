const express = require('express');
const router = express.Router();
const authController = require('../Controller/Auth');
const userController = require('../Controller/User');
const authMiddleware = require('../middleware/auth');
const adminauth = require('../middleware/adminAuth.js')

// Public routes
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);

// Password reset routes (public)
router.post('/forgot-password', userController.forgotPassword);
router.post('/verify-otp', userController.verifyOtp);
router.post('/reset-password', userController.resetPassword);

// Protected routes (require authentication)
router.post('/logout', authMiddleware, authController.logout);
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);


router.post('/register',authMiddleware,adminauth,authController.register);
router.get('/audit-data',authMiddleware,adminauth,authController.getAuditData);


module.exports = router;
