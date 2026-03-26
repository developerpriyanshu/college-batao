const CounsellingLead = require('../models/CounsellingLead');

exports.submit = async (req, res) => {
    try {
        const { name, email, phone, courseInterest, message } = req.body;
        if (!name || !email || !phone || !courseInterest) {
            return res.status(400).json({ success: false, message: 'All required fields must be filled' });
        }
        await CounsellingLead.create({ name, email, phone, courseInterest, message });
        res.status(201).json({
            success: true,
            message: 'Request submitted! Our counsellor will contact you within 24 hours.'
        });
    } catch (error) {
        console.error('Counselling submit:', error);
        res.status(500).json({ success: false, message: 'Failed to submit request' });
    }
};