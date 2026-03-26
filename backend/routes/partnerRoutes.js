const router = require('express').Router();
const ctrl = require('../controllers/partnerController');

// Public routes
router.get('/', ctrl.getPartners);
router.get('/:id', ctrl.getPartnerById);

// Admin routes (future mein auth middleware lagana yahan)
router.post('/', ctrl.createPartner);
router.put('/:id', ctrl.updatePartner);
router.delete('/:id', ctrl.deletePartner);

module.exports = router;