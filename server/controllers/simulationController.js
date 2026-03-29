const Simulation = require('../models/Simulation');
const Organization = require('../models/Organization');

// @desc    Create a simulation
// @route   POST /api/simulation/create
// @access  Private (admin)
exports.createSimulation = async (req, res) => {
  try {
    const { title, type, warningText, theme, description } = req.body;

    const org = await Organization.findById(req.user.organizationId);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    // Check plan limits
    if (org.simulationsUsed >= org.maxSimulations) {
      return res.status(403).json({
        success: false,
        error: `Plan limit reached (${org.maxSimulations} simulations). Please upgrade your plan.`
      });
    }

    const simulation = await Simulation.create({
      title,
      type,
      warningText,
      theme,
      description,
      organizationId: org._id,
      createdBy: req.user._id
    });

    // Increment simulation count
    org.simulationsUsed += 1;
    await org.save();

    res.status(201).json({ success: true, data: simulation });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get all simulations for an organization
// @route   GET /api/simulation
// @access  Private
exports.getSimulations = async (req, res) => {
  try {
    const simulations = await Simulation.find({ organizationId: req.user.organizationId })
      .sort('-createdAt')
      .populate('createdBy', 'name email');

    res.status(200).json({ success: true, count: simulations.length, data: simulations });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get a single simulation by shareable link (public)
// @route   GET /api/simulation/public/:link
// @access  Public
exports.getSimulationByLink = async (req, res) => {
  try {
    const simulation = await Simulation.findOne({
      shareableLink: req.params.link,
      isActive: true
    });

    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found or inactive' });
    }

    // Increment view count
    simulation.totalViews += 1;
    await simulation.save();

    res.status(200).json({ success: true, data: simulation });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get a single simulation by ID
// @route   GET /api/simulation/:id
// @access  Private
exports.getSimulationById = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found' });
    }

    res.status(200).json({ success: true, data: simulation });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Toggle simulation active status
// @route   PUT /api/simulation/:id/toggle
// @access  Private (admin)
exports.toggleSimulation = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found' });
    }

    simulation.isActive = !simulation.isActive;
    await simulation.save();

    res.status(200).json({ success: true, data: simulation });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Delete simulation
// @route   DELETE /api/simulation/:id
// @access  Private (admin)
exports.deleteSimulation = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, error: 'Simulation not found' });
    }

    await simulation.deleteOne();
    res.status(200).json({ success: true, message: 'Simulation deleted' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
