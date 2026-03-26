const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    area: String,
    city: String,
    state: String,
    image_url: String,
    ranking: Number,
    rating: { type: Number, min: 0, max: 5 },
    fees_range: String,
    courses_offered: [String],
    placement_percentage: Number,
    type: {
        type: String,
        enum: ['Engineering', 'Medical', 'Management', 'Arts & Science', 'Law', 'Other']
    },
    description: String,
    website: String,
    institution_type: String,     // Government / Private
    level: String,     // UG / PG / Diploma
    aicte_id: String,     // AICTE unique ID
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] }
    }
}, { timestamps: true });

collegeSchema.index({ location: '2dsphere' });
collegeSchema.index({ name: 'text', city: 'text', state: 'text', courses_offered: 'text' });
collegeSchema.index({ aicte_id: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('College', collegeSchema);
