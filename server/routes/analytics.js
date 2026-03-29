const express = require('express');
const { getAnalytics, getLeaderboard } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin'), getAnalytics);
router.get('/leaderboard', protect, getLeaderboard);

module.exports = router;
