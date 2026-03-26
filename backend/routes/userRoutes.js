const express = require('express');
const router = express.Router();
const userAuth = require('../middleware/userAuth');
const {
    sendOtp, verifyOtp, signin,
    getMe, updateMe,
    forgotPassword, resetPassword,
} = require('../controllers/Usercontroller');

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/signin', signin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me', userAuth, getMe);
router.put('/me', userAuth, updateMe);

module.exports = router;