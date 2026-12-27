const express = require('express');
const router = express.Router();
const authController = require('../Controller/Auth');
const userController = require('../Controller/User');
const authMiddleware = require('../middleware/auth');
const adminauth = require('../middleware/adminAuth.js') 
const {requireTurnstile} = require('../middleware/turnstile.middleware.js')

// Public routes
router.post('/login',requireTurnstile("login"), authController.login);
router.post('/refresh-token', authController.refreshToken);

// Password reset routes (public)
router.post('/forgot-password',requireTurnstile("forgot_password"), userController.forgotPassword);
router.post('/verify-otp',requireTurnstile('verify_otp'), userController.verifyOtp);
router.post('/reset-password',requireTurnstile('reset_password'), userController.resetPassword);

// Protected routes (require authentication)
router.post('/logout', authMiddleware, authController.logout);
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);


router.post('/register',authMiddleware,adminauth,authController.register);
router.get('/audit-data',authMiddleware,adminauth,authController.getAuditData);


module.exports = router;
