const mongoose = require('mongoose');

const gameProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  xp: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  badges: [{
    type: String
  }],
  streakCount: {
    type: Number,
    default: 0
  },
  lastActiveDate: {
    type: String, // Stored as ISO date string or similar to track daily streak
    default: null
  },
  securityScore: {
    type: Number,
    default: 50
  },
  completedChallenges: [{
    type: String
  }],
  dailyHistory: {
    type: Map,
    of: [Number],
    default: {}
  },
  stats: {
    phishingCorrect: { type: Number, default: 0 },
    passwordsTested: { type: Number, default: 0 },
    scenariosCompleted: { type: Number, default: 0 },
    hacksSpotted: { type: Number, default: 0 },
    incidentsResolved: { type: Number, default: 0 },
    labsCompleted: { type: Number, default: 0 },
    breachesChecked: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.model('GameProgress', gameProgressSchema);
