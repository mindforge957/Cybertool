const express = require('express');
const { createCheckout, verifyPayment, getSubscriptionStatus, handleWebhook } = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/checkout', protect, authorize('admin'), createCheckout);
router.post('/verify', protect, authorize('admin'), verifyPayment);
router.get('/status', protect, getSubscriptionStatus);
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook); // Razorpay webhook raw body if using built-in crypto verification, but since we parsed json, Express json middleware is fine too. Let's rely on global json middleware

module.exports = router;
