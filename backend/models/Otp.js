const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, trim: true },
    otp: { type: String, required: true },
    // Store signup data temporarily until OTP verified
    name: { type: String, required: true },
    phone: { type: String, required: true },
    password: { type: String, required: true }, // already hashed
    createdAt: { type: Date, default: Date.now, expires: 600 }, // auto-delete after 10 min
});

module.exports = mongoose.model('OTP', otpSchema);