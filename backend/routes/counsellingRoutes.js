const router = require('express').Router();
const { submit } = require('../controllers/counsellingController');
router.post('/', submit);
module.exports = router;