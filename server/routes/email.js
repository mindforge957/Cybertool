const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { sendSimulationEmail } = require('../services/emailService');
const Simulation = require('../models/Simulation');
const Organization = require('../models/Organization');

const router = express.Router();

// @desc    Send simulation link via email
// @route   POST /api/email/send-simulation
// @access  Private (admin)
router.post('/send-simulation', protect, authorize('admin'), async (req, res) => {
  try {
    const { email, simulationId } = req.body;

    const simulation = await Simulation.findById(simulationId);
    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found' });
    }

    const org = await Organization.findById(req.user.organizationId);
    const orgName = org?.name || 'SecureLab Pro';

    const result = await sendSimulationEmail(
      email,
      simulation.title,
      simulation.shareableLink,
      orgName
    );

    res.status(200).json({
      success: true,
      message: `Simulation link sent to ${email}`,
      mode: result.mode
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
