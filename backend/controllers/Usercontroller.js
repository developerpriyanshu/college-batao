const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const OTP = require('../models/Otp');
const { sendOTPEmail, sendWelcomeEmail, sendUserResetPasswordEmail } = require('../utils/mailer');

// ── Helpers ────────────────────────────────────────────────────
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const isValidPhone = (p) => /^[6-9]\d{9}$/.test(p.replace(/\s|-/g, ''));

// ── POST /api/users/send-otp ───────────────────────────────────
const sendOtp = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name?.trim() || !email?.trim() || !phone?.trim() || !password)
            return res.status(400).json({ success: false, message: 'All fields are required' });

        if (!isValidEmail(email))
            return res.status(400).json({ success: false, message: 'Invalid email address' });

        if (!isValidPhone(phone))
            return res.status(400).json({ success: false, message: 'Enter a valid 10-digit Indian mobile number' });

        if (password.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

        if (name.trim().length < 2)
            return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });

        const exists = await User.findOne({ email: email.toLowerCase().trim() });
        if (exists)
            return res.status(409).json({ success: false, message: 'This email is already registered. Please sign in.' });

        const hashedPassword = await bcrypt.hash(password, 12);
        const otp = generateOTP();

        await OTP.deleteMany({ email: email.toLowerCase().trim() });
        await OTP.create({
            email: email.toLowerCase().trim(),
            otp,
            name: name.trim(),
            phone: phone.trim(),
            password: hashedPassword,
        });

        try {
            await sendOTPEmail({ name: name.trim(), email: email.toLowerCase().trim(), otp });
        } catch (emailErr) {
            console.error('Send OTP email error:', emailErr.message);
        }

        res.json({ success: true, message: `Verification code sent to ${email}` });
    } catch (err) {
        console.error('Send OTP error:', err.message);
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
};

// ── POST /api/users/verify-otp ────────────────────────────────
const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email?.trim() || !otp?.trim())
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });

        const record = await OTP.findOne({ email: email.toLowerCase().trim() });

        if (!record)
            return res.status(400).json({ success: false, message: 'OTP expired or not found. Please request a new one.' });

        if (record.otp !== otp.trim())
            return res.status(400).json({ success: false, message: 'Incorrect OTP. Please try again.' });

        const exists = await User.findOne({ email: record.email });
        if (exists)
            return res.status(409).json({ success: false, message: 'This email is already registered. Please sign in.' });

        // ✅ insertOne bypasses pre('save') hook — password already hashed in sendOtp
        const now = new Date();
        const result = await User.collection.insertOne({
            name: record.name,
            email: record.email,
            phone: record.phone,
            password: record.password,
            avatar: '',
            savedColleges: [],
            resetPasswordToken: null,
            resetPasswordExpires: null,
            createdAt: now,
            updatedAt: now,
        });

        await OTP.deleteMany({ email: record.email });

        const newUser = {
            id: result.insertedId,
            name: record.name,
            email: record.email,
            phone: record.phone,
            avatar: '',
        };

        sendWelcomeEmail({ name: newUser.name, email: newUser.email, phone: newUser.phone }).catch(() => { });

        const token = generateToken(result.insertedId);
        res.status(201).json({ success: true, token, user: newUser });
    } catch (err) {
        console.error('Verify OTP error:', err.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ── POST /api/users/signin ────────────────────────────────────
const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password)
            return res.status(400).json({ success: false, message: 'Email and password are required' });

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });

        const match = await user.comparePassword(password);
        if (!match)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });

        const token = generateToken(user._id);
        res.json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar },
        });
    } catch (err) {
        console.error('Signin error:', err.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ── GET /api/users/me ─────────────────────────────────────────
const getMe = (req, res) => {
    const { _id, name, email, phone, avatar, savedColleges, createdAt } = req.user;
    res.json({ success: true, user: { id: _id, name, email, phone, avatar, savedColleges, createdAt } });
};

// ── PUT /api/users/me ─────────────────────────────────────────
const updateMe = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name?.trim() || name.trim().length < 2)
            return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name: name.trim() },
            { new: true, runValidators: true }
        ).select('-password');

        res.json({ success: true, user });
    } catch (err) {
        console.error('Update me error:', err.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ── POST /api/users/forgot-password ──────────────────────────
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email)
            return res.status(400).json({ success: false, message: 'Email is required' });

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        // Always return success — don't reveal if email exists
        if (!user)
            return res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });

        const resetToken = user.generateResetToken();
        await user.save({ validateBeforeSave: false });

        const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        // ✅ Email error pe rollback nahi — sirf log karo
        try {
            await sendUserResetPasswordEmail({ name: user.name, email: user.email, resetURL });
        } catch (emailErr) {
            console.error('[forgotPassword] Email error:', emailErr.message);
        }

        res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
    } catch (err) {
        console.error('Forgot password error:', err.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ── POST /api/users/reset-password/:token ────────────────────
const resetPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const { token } = req.params;

        if (!newPassword || newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user)
            return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired' });

        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save(); // pre('save') hook will hash new password

        res.json({ success: true, message: 'Password reset successfully. Please sign in.' });
    } catch (err) {
        console.error('Reset password error:', err.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { sendOtp, verifyOtp, signin, getMe, updateMe, forgotPassword, resetPassword };