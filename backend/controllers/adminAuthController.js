const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Admin = require('../models/Admin');
const { sendResetPasswordEmail } = require('../utils/mailer');

// ── POST /api/admin/auth/login ─────────────────────────────────
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ success: false, message: 'Email and password required' });

        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
        if (!admin)
            return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const isMatch = await admin.comparePassword(password);
        if (!isMatch)
            return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const token = jwt.sign(
            { id: admin._id, email: admin.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.json({
            success: true,
            token,
            admin: { id: admin._id, name: admin.name, email: admin.email },
        });
    } catch (err) {
        console.error('[adminLogin]', err.message);
        return res.status(500).json({ success: false, message: 'Login failed' });
    }
};

// ── GET /api/admin/auth/me ─────────────────────────────────────
exports.getMe = async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin._id).select('-password -resetPasswordToken -resetPasswordExpires');
        return res.json({ success: true, admin });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Failed to get admin' });
    }
};

// ── POST /api/admin/auth/logout ───────────────────────────────
// JWT is stateless — logout is handled on frontend by removing token.
// This endpoint exists for production logging / future token blacklisting.
exports.logout = async (req, res) => {
    try {
        // Future: add token to a blacklist (Redis etc.)
        return res.json({ success: true, message: 'Logged out successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Logout failed' });
    }
};

// ── PUT /api/admin/auth/change-password ───────────────────────
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword)
            return res.status(400).json({ success: false, message: 'Both fields required' });

        if (newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

        if (currentPassword === newPassword)
            return res.status(400).json({ success: false, message: 'New password must be different from current password' });

        const admin = await Admin.findById(req.admin._id);
        const isMatch = await admin.comparePassword(currentPassword);
        if (!isMatch)
            return res.status(400).json({ success: false, message: 'Current password is incorrect' });

        admin.password = newPassword;
        await admin.save(); // pre('save') hook will hash it

        return res.json({ success: true, message: 'Password changed successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Failed to change password' });
    }
};

// ── POST /api/admin/auth/forgot-password ──────────────────────
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email)
            return res.status(400).json({ success: false, message: 'Email is required' });

        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

        // Always return success — don't reveal if email exists
        if (!admin)
            return res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });

        const resetToken = admin.generateResetToken();
        await admin.save({ validateBeforeSave: false });

        const resetURL = `${process.env.ADMIN_URL}/reset-password/${resetToken}`;

        try {
            await sendResetPasswordEmail({ name: admin.name, email: admin.email, resetURL });
        } catch (emailErr) {
            // Rollback token if email fails
            admin.resetPasswordToken = null;
            admin.resetPasswordExpires = null;
            await admin.save({ validateBeforeSave: false });
            console.error('[forgotPassword] Email error:', emailErr.message);
            return res.status(500).json({ success: false, message: 'Failed to send reset email. Try again.' });
        }

        return res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
    } catch (err) {
        console.error('[forgotPassword]', err.message);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ── POST /api/admin/auth/reset-password/:token ────────────────
exports.resetPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const { token } = req.params;

        if (!newPassword || newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

        // Hash the incoming token to compare with stored hash
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const admin = await Admin.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!admin)
            return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired' });

        admin.password = newPassword;
        admin.resetPasswordToken = null;
        admin.resetPasswordExpires = null;
        await admin.save();

        return res.json({ success: true, message: 'Password reset successfully. Please login.' });
    } catch (err) {
        console.error('[resetPassword]', err.message);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};