const College = require('../models/College');
const Partner = require('../models/Partner');
const CounsellingLead = require('../models/CounsellingLead');
const ContactMessage = require('../models/ContactMessage');

// ══════════════════════════════════════════════════════════════
//  COLLEGES
// ══════════════════════════════════════════════════════════════

exports.createCollege = async (req, res) => {
    try {
        const college = await College.create(req.body);
        return res.status(201).json({ success: true, result: college, message: 'College added' });
    } catch (err) {
        console.error('[createCollege]', err.message);
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateCollege = async (req, res) => {
    try {
        const college = await College.findByIdAndUpdate(
            req.params.id,
            { ...req.body },
            { new: true, runValidators: true }
        );
        if (!college) return res.status(404).json({ success: false, message: 'College not found' });
        return res.json({ success: true, result: college, message: 'College updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteCollege = async (req, res) => {
    try {
        const college = await College.findByIdAndDelete(req.params.id);
        if (!college) return res.status(404).json({ success: false, message: 'College not found' });
        return res.json({ success: true, message: 'College deleted' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// ══════════════════════════════════════════════════════════════
//  PARTNERS
// ══════════════════════════════════════════════════════════════

exports.createPartner = async (req, res) => {
    try {
        const partner = await Partner.create(req.body);
        return res.status(201).json({ success: true, result: partner, message: 'Partner added' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.updatePartner = async (req, res) => {
    try {
        const partner = await Partner.findByIdAndUpdate(
            req.params.id,
            { ...req.body },
            { new: true, runValidators: true }
        );
        if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
        return res.json({ success: true, result: partner, message: 'Partner updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.deletePartner = async (req, res) => {
    try {
        await Partner.findByIdAndUpdate(req.params.id, { active: false });
        return res.json({ success: true, message: 'Partner removed' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// ══════════════════════════════════════════════════════════════
//  COUNSELLING LEADS
// ══════════════════════════════════════════════════════════════

exports.getLeads = async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const skip = (Number(page) - 1) * Number(limit);
        const [results, total] = await Promise.all([
            CounsellingLead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
            CounsellingLead.countDocuments(filter),
        ]);

        return res.json({
            success: true, results, total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const lead = await CounsellingLead.findByIdAndUpdate(
            req.params.id, { status }, { new: true }
        );
        if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
        return res.json({ success: true, result: lead, message: 'Status updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteLead = async (req, res) => {
    try {
        await CounsellingLead.findByIdAndDelete(req.params.id);
        return res.json({ success: true, message: 'Lead deleted' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// ══════════════════════════════════════════════════════════════
//  CONTACT MESSAGES
// ══════════════════════════════════════════════════════════════

exports.getMessages = async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const skip = (Number(page) - 1) * Number(limit);
        const [results, total] = await Promise.all([
            ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
            ContactMessage.countDocuments(filter),
        ]);

        return res.json({
            success: true, results, total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateMessageStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const msg = await ContactMessage.findByIdAndUpdate(
            req.params.id, { status }, { new: true }
        );
        if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
        return res.json({ success: true, result: msg, message: 'Status updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteMessage = async (req, res) => {
    try {
        await ContactMessage.findByIdAndDelete(req.params.id);
        return res.json({ success: true, message: 'Message deleted' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};