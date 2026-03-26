const router = require('express').Router();
const authCtrl = require('../controllers/adminAuthController');
const adminCtrl = require('../controllers/adminController');
const auth = require('../middleware/auth');

// ── Auth ──────────────────────────────────────────────────────
router.post('/auth/login', authCtrl.login);
router.post('/auth/logout', auth, authCtrl.logout);
router.get('/auth/me', auth, authCtrl.getMe);
router.put('/auth/change-password', auth, authCtrl.changePassword);
router.post('/auth/forgot-password', authCtrl.forgotPassword);
router.post('/auth/reset-password/:token', authCtrl.resetPassword);

// ── Colleges ──────────────────────────────────────────────────
router.post('/colleges', auth, adminCtrl.createCollege);
router.put('/colleges/:id', auth, adminCtrl.updateCollege);
router.delete('/colleges/:id', auth, adminCtrl.deleteCollege);

// ── Partners ──────────────────────────────────────────────────
router.post('/partners', auth, adminCtrl.createPartner);
router.put('/partners/:id', auth, adminCtrl.updatePartner);
router.delete('/partners/:id', auth, adminCtrl.deletePartner);

// ── Leads ─────────────────────────────────────────────────────
router.get('/leads', auth, adminCtrl.getLeads);
router.put('/leads/:id', auth, adminCtrl.updateLeadStatus);
router.delete('/leads/:id', auth, adminCtrl.deleteLead);

// ── Messages ──────────────────────────────────────────────────
router.get('/messages', auth, adminCtrl.getMessages);
router.put('/messages/:id', auth, adminCtrl.updateMessageStatus);
router.delete('/messages/:id', auth, adminCtrl.deleteMessage);

module.exports = router;