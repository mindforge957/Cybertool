const TrackingEvent = require('../models/TrackingEvent');
const Simulation = require('../models/Simulation');
const { calculateRiskScore } = require('../services/riskEngine');
const crypto = require('crypto');

// @desc    Log a tracking event from simulation page
// @route   POST /api/track
// @access  Public
exports.logEvent = async (req, res) => {
  try {
    const { simulationId, sessionId, action, responseTimeMs, deviceType, browser } = req.body;

    // Validate simulation exists
    const simulation = await Simulation.findById(simulationId);
    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found' });
    }

    // Calculate risk score
    const riskScore = calculateRiskScore(action, responseTimeMs, deviceType);

    // Hash IP for privacy
    const ipHash = crypto.createHash('sha256')
      .update(req.ip || 'unknown')
      .digest('hex')
      .substring(0, 16);

    const event = await TrackingEvent.create({
      simulationId,
      sessionId,
      action,
      responseTimeMs,
      deviceType,
      browser,
      riskScore,
      ipHash,
      userAgent: req.headers['user-agent']
    });

    // Update simulation counters
    if (action.startsWith('allow')) {
      simulation.totalAllows += 1;
    } else if (action.startsWith('deny')) {
      simulation.totalDenies += 1;
    }
    await simulation.save();

    res.status(201).json({ success: true, data: { riskScore, eventId: event._id } });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get events for a simulation
// @route   GET /api/track/:simulationId
// @access  Private
exports.getEvents = async (req, res) => {
  try {
    const events = await TrackingEvent.find({ simulationId: req.params.simulationId })
      .sort('-createdAt')
      .limit(500);

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
