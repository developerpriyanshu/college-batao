const Testimonial = require('../models/Testimonial');

// ── GET /api/testimonials  (public) ────────────────────────────
// Returns only active testimonials sorted by order then createdAt
exports.getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.find({ active: true })
            .sort({ order: 1, createdAt: -1 })
            .lean();
        return res.json({ success: true, results: testimonials });
    } catch (err) {
        console.error('[getTestimonials]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch testimonials' });
    }
};

// ── GET /api/testimonials/all  (admin - includes inactive) ─────
exports.getAllTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.find()
            .sort({ order: 1, createdAt: -1 })
            .lean();
        return res.json({ success: true, results: testimonials });
    } catch (err) {
        console.error('[getAllTestimonials]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch testimonials' });
    }
};

// ── POST /api/testimonials  (admin) ───────────────────────────
exports.createTestimonial = async (req, res) => {
    try {
        const { name, course, college, message, rating, avatar, active, order } = req.body;

        if (!name || !course || !college || !message) {
            return res.status(400).json({ success: false, message: 'Name, course, college and message are required' });
        }

        const testimonial = await Testimonial.create({
            name, course, college, message,
            rating: rating || 5,
            avatar: avatar || '',
            active: active !== undefined ? active : true,
            order: order || 0,
        });

        return res.status(201).json({ success: true, result: testimonial });
    } catch (err) {
        console.error('[createTestimonial]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to create testimonial' });
    }
};

// ── PUT /api/testimonials/:id  (admin) ────────────────────────
exports.updateTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!testimonial) {
            return res.status(404).json({ success: false, message: 'Testimonial not found' });
        }
        return res.json({ success: true, result: testimonial });
    } catch (err) {
        console.error('[updateTestimonial]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to update testimonial' });
    }
};

// ── DELETE /api/testimonials/:id  (admin) ─────────────────────
exports.deleteTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
        if (!testimonial) {
            return res.status(404).json({ success: false, message: 'Testimonial not found' });
        }
        return res.json({ success: true, message: 'Testimonial deleted' });
    } catch (err) {
        console.error('[deleteTestimonial]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to delete testimonial' });
    }
};

// ── PATCH /api/testimonials/:id/toggle  (admin) ───────────────
exports.toggleActive = async (req, res) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);
        if (!testimonial) {
            return res.status(404).json({ success: false, message: 'Testimonial not found' });
        }
        testimonial.active = !testimonial.active;
        await testimonial.save();
        return res.json({ success: true, result: testimonial });
    } catch (err) {
        console.error('[toggleActive]', err.message);
        return res.status(500).json({ success: false, message: 'Failed to toggle status' });
    }
};