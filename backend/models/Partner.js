const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    category: {
        type: String,
        enum: ['Management', 'Engineering', 'Medical', 'Science', 'Law', 'Arts'],
        default: 'Management'
    },
    programs: [{ type: String, trim: true }],
    website: { type: String, default: '' },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Partner', partnerSchema);