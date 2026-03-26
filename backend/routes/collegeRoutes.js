const router = require('express').Router();
const ctrl = require('../controllers/collegeController');

router.get('/search', ctrl.searchColleges);
router.get('/featured', ctrl.getFeaturedColleges);
router.get('/', ctrl.getColleges);
router.get('/:id', ctrl.getCollegeById);   // ← new

module.exports = router;