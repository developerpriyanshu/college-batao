const router = require('express').Router();
const ctrl = require('../controllers/testimonialcontroller');
const auth = require('../middleware/auth'); // admin auth middleware

// Public
router.get('/', ctrl.getTestimonials);

// Admin only
router.get('/all', auth, ctrl.getAllTestimonials);
router.post('/', auth, ctrl.createTestimonial);
router.put('/:id', auth, ctrl.updateTestimonial);
router.delete('/:id', auth, ctrl.deleteTestimonial);
router.patch('/:id/toggle', auth, ctrl.toggleActive);

module.exports = router;