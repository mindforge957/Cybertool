const Organization = require('../models/Organization');
const User = require('../models/User');
const crypto = require('crypto');

// @desc    Create organization
// @route   POST /api/org/create
// @access  Private (admin)
exports.createOrganization = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if user already owns an org
    const existing = await Organization.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, error: 'You already own an organization' });
    }

    const org = await Organization.create({
      name,
      owner: req.user._id,
      members: [req.user._id]
    });

    // Update user role to admin and link org
    await User.findByIdAndUpdate(req.user._id, {
      role: 'admin',
      organizationId: org._id
    });

    res.status(201).json({ success: true, data: org });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get organization details
// @route   GET /api/org
// @access  Private
exports.getOrganization = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.organizationId)
      .populate('members', 'name email role awarenessScore createdAt')
      .populate('owner', 'name email');

    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    res.status(200).json({ success: true, data: org });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Invite member by email
// @route   POST /api/org/invite
// @access  Private (admin)
exports.inviteMember = async (req, res) => {
  try {
    const { email } = req.body;
    const org = await Organization.findById(req.user.organizationId);

    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    if (org.members.length >= org.maxUsers) {
      return res.status(403).json({ success: false, error: `Plan limit reached (${org.maxUsers} users). Please upgrade your plan.` });
    }

    // Generate invite code
    const code = crypto.randomBytes(6).toString('hex');
    org.inviteCodes.push({ email, code });
    await org.save();

    // In production, send this via email
    res.status(200).json({
      success: true,
      data: { email, inviteCode: code },
      message: `Invite code generated for ${email}`
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Join organization with invite code
// @route   POST /api/org/join
// @access  Private
exports.joinOrganization = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    const org = await Organization.findOne({
      'inviteCodes.code': inviteCode,
      'inviteCodes.used': false
    });

    if (!org) {
      return res.status(400).json({ success: false, error: 'Invalid or expired invite code' });
    }

    // Mark invite as used
    const invite = org.inviteCodes.find(i => i.code === inviteCode && !i.used);
    invite.used = true;

    // Add user to members
    if (!org.members.includes(req.user._id)) {
      if (org.members.length >= org.maxUsers) {
        return res.status(403).json({ success: false, error: `Organization member limit reached (${org.maxUsers} users). Administrator must upgrade their plan.` });
      }
      org.members.push(req.user._id);
    }
    await org.save();

    // Update user
    await User.findByIdAndUpdate(req.user._id, { organizationId: org._id });

    res.status(200).json({ success: true, data: org, message: 'Joined organization successfully' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Remove member
// @route   DELETE /api/org/members/:userId
// @access  Private (admin)
exports.removeMember = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.organizationId);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    // Can't remove the owner
    if (req.params.userId === org.owner.toString()) {
      return res.status(400).json({ success: false, error: 'Cannot remove the organization owner' });
    }

    org.members = org.members.filter(m => m.toString() !== req.params.userId);
    await org.save();

    // Unlink user from org
    await User.findByIdAndUpdate(req.params.userId, {
      organizationId: null,
      role: 'user'
    });

    res.status(200).json({ success: true, message: 'Member removed' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
