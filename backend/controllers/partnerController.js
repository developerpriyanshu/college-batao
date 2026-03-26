const Partner = require('../models/Partner');

// GET /api/partners — all active partners
exports.getPartners = async (req, res) => {
    try {
        const { city, category } = req.query;
        const filter = { active: true }; // Sirf active partners hi dikhayenge

        if (city && city !== 'All') filter.city = { $regex: city, $options: 'i' };
        if (category && category !== 'All') filter.category = { $regex: category, $options: 'i' };

        const partners = await Partner.find(filter)
            .sort({ order: 1, name: 1 }) // Priority order phir name
            .lean();

        res.json({ success: true, results: partners, total: partners.length });
    } catch (err) {
        console.error('[getPartners]', err.message);
        res.status(500).json({ success: false, message: 'Failed to fetch partners' });
    }
};

// GET /api/partners/:id
exports.getPartnerById = async (req, res) => {
    try {
        const partner = await Partner.findById(req.params.id).lean();
        if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
        res.json({ success: true, result: partner });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Invalid ID or Server Error' });
    }
};

// POST /api/partners
exports.createPartner = async (req, res) => {
    try {
        const { name, city, state } = req.body;

        // Basic validation
        if (!name || !city || !state) {
            return res.status(400).json({ success: false, message: 'Name, City, and State are required' });
        }

        const partner = await Partner.create({
            ...req.body,
            active: true // Forcefully active on creation
        });

        res.status(201).json({ success: true, result: partner, message: 'Partner added successfully' });
    } catch (err) {
        console.error('[createPartner]', err.message);
        res.status(500).json({ success: false, message: 'Failed to create partner' });
    }
};

// PUT /api/partners/:id
exports.updatePartner = async (req, res) => {
    try {
        const partner = await Partner.findByIdAndUpdate(
            req.params.id,
            { $set: req.body }, // Use $set for cleaner updates
            { new: true, runValidators: true }
        );

        if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
        res.json({ success: true, result: partner, message: 'Partner updated successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Update failed' });
    }
};

// DELETE /api/partners/:id (Soft Delete)
exports.deletePartner = async (req, res) => {
    try {
        const partner = await Partner.findByIdAndUpdate(
            req.params.id,
            { active: false }, // Database se delete nahi hoga, sirf hide hoga
            { new: true }
        );

        if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
        res.json({ success: true, message: 'Partner deactivated successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Delete failed' });
    }
};