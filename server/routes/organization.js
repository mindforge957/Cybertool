const express = require('express');
const {
  createOrganization,
  getOrganization,
  inviteMember,
  joinOrganization,
  removeMember
} = require('../controllers/organizationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/create', protect, createOrganization);
router.get('/', protect, getOrganization);
router.post('/invite', protect, authorize('admin'), inviteMember);
router.post('/join', protect, joinOrganization);
router.delete('/members/:userId', protect, authorize('admin'), removeMember);

module.exports = router;
