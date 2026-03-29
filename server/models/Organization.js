const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add an organization name'],
    trim: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  plan: {
    type: String,
    enum: ['free', 'starter', 'pro'],
    default: 'free'
  },
  simulationsUsed: {
    type: Number,
    default: 0
  },
  maxSimulations: {
    type: Number,
    default: 5 // Free tier limit
  },
  maxUsers: {
    type: Number,
    default: 10 // Free tier limit
  },
  razorpayCustomerId: String,
  inviteCodes: [{
    email: String,
    code: String,
    used: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Organization', organizationSchema);
