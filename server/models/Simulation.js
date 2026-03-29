const mongoose = require('mongoose');
const crypto = require('crypto');

const simulationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a simulation title']
  },
  type: {
    type: String,
    enum: ['camera', 'location', 'both'],
    required: [true, 'Please select a simulation type']
  },
  warningText: {
    type: String,
    default: 'This is a cybersecurity awareness simulation. No real data is collected.'
  },
  theme: {
    type: String,
    enum: ['dark', 'light', 'neon'],
    default: 'dark'
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shareableLink: {
    type: String,
    unique: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: String,
  totalViews: { type: Number, default: 0 },
  totalAllows: { type: Number, default: 0 },
  totalDenies: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Generate unique shareable link before saving
simulationSchema.pre('save', function() {
  if (!this.shareableLink) {
    this.shareableLink = crypto.randomBytes(12).toString('hex');
  }
});

module.exports = mongoose.model('Simulation', simulationSchema);
