const mongoose = require('mongoose');

const trackingEventSchema = new mongoose.Schema({
  simulationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Simulation',
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ['view', 'allow_camera', 'deny_camera', 'allow_location', 'deny_location'],
    required: true
  },
  responseTimeMs: {
    type: Number, // Time from page load to action in ms
    default: 0
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'unknown'],
    default: 'unknown'
  },
  browser: String,
  userAgent: String,
  riskScore: {
    type: Number, // 0-100, calculated by risk engine
    default: 0
  },
  ipHash: String, // Hashed IP for privacy
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index for fast analytics queries
trackingEventSchema.index({ simulationId: 1, createdAt: -1 });
trackingEventSchema.index({ action: 1 });

module.exports = mongoose.model('TrackingEvent', trackingEventSchema);
