const express = require('express');
const router = express.Router();
const { getProgress, updateProgress } = require('../controllers/gameController');
const { protect } = require('../middleware/auth'); // Assuming protect is the standard auth middleware name

// @route   GET /api/game/progress
// @desc    Get current game progress
// @access  Private
router.get('/progress', protect, getProgress);

// @route   PUT /api/game/progress
// @desc    Update game progress (batch sync)
// @access  Private
router.put('/progress', protect, updateProgress);

module.exports = router;
