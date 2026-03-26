const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    avatar: { type: String, default: '' },         // optional image URL
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },           // for custom sorting
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);