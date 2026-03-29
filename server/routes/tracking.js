const express = require('express');
const { logEvent, getEvents } = require('../controllers/trackingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', logEvent); // Public - simulation pages post events here
router.get('/:simulationId', protect, getEvents);

module.exports = router;
