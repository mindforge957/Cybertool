const crypto = require('crypto');
const Organization = require('../models/Organization');
const Subscription = require('../models/Subscription');
const { getRazorpayInstance, getOrCreatePlanId } = require('../services/razorpayService');

const PLAN_LIMITS = {
  starter: { maxSimulations: 50, maxUsers: 50 },
  pro: { maxSimulations: 999999, maxUsers: 999999 } // unlimited
};

// @desc    Create Razorpay Subscription
// @route   POST /api/billing/checkout
// @access  Private (admin)
exports.createCheckout = async (req, res) => {
  try {
    const { plan } = req.body; // 'starter' or 'pro'

    if (plan !== 'starter' && plan !== 'pro') {
      return res.status(400).json({ success: false, error: 'Invalid plan selected' });
    }

    const org = await Organization.findById(req.user.organizationId);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    // Get the Plan ID for the selected tier
    const planId = await getOrCreatePlanId(plan);

    const rp = getRazorpayInstance();
    if (!rp) {
      // If no Razorpay keys are set, fallback to simulating success (for dev without keys)
      return res.status(200).json({
        success: true,
        mockMode: true,
        data: { id: `sub_mock_${Date.now()}` }
      });
    }

    // Create a new subscription on Razorpay
    const subscription = await rp.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 120, // Keep active for 10 years (monthly) unless cancelled
    });

    res.status(200).json({
      success: true,
      data: subscription // Returns the underlying subscription object including `id`
    });
  } catch (err) {
    console.error('Razorpay checkout error:', err);
    res.status(400).json({ success: false, error: err.message || 'Payment initiation failed' });
  }
};

// @desc    Verify Razorpay Payment
// @route   POST /api/billing/verify
// @access  Private (admin)
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature, plan } = req.body;

    const org = await Organization.findById(req.user.organizationId);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    // If running in dev/mock mode
    if (!process.env.RAZORPAY_KEY_SECRET) {
      org.plan = plan;
      org.maxSimulations = PLAN_LIMITS[plan].maxSimulations;
      org.maxUsers = PLAN_LIMITS[plan].maxUsers;
      await org.save();

      await Subscription.findOneAndUpdate(
        { organizationId: org._id },
        {
          plan,
          status: 'active',
          razorpaySubscriptionId: razorpay_subscription_id || `sub_mock_${Date.now()}`
        },
        { upsert: true, new: true }
      );

      return res.status(200).json({ success: true, message: `Upgraded to ${plan} mode (Mock)` });
    }

    // 1. Verify Signature
    const body = razorpay_payment_id + '|' + razorpay_subscription_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Payment verification failed: Invalid signature' });
    }

    // 2. Fetch subscription from Razorpay to confirm plan details
    const rp = getRazorpayInstance();
    const rpSubscription = await rp.subscriptions.fetch(razorpay_subscription_id);

    // 3. Update DB
    org.plan = plan;
    org.maxSimulations = PLAN_LIMITS[plan].maxSimulations;
    org.maxUsers = PLAN_LIMITS[plan].maxUsers;
    await org.save();

    await Subscription.findOneAndUpdate(
      { organizationId: org._id },
      {
        plan,
        status: rpSubscription.status,
        razorpaySubscriptionId: rpSubscription.id,
        razorpayPlanId: rpSubscription.plan_id,
        razorpayCustomerId: rpSubscription.customer_id,
        currentPeriodStart: new Date(rpSubscription.current_start * 1000),
        currentPeriodEnd: new Date(rpSubscription.current_end * 1000)
      },
      { upsert: true, new: true }
    );

    res.status(200).json({ success: true, message: `Payment verified. Upgraded to ${plan} plan.` });
  } catch (err) {
    console.error('Razorpay verification error:', err);
    res.status(400).json({ success: false, error: err.message || 'Payment verification failed' });
  }
};

// @desc    Get subscription status
// @route   GET /api/billing/status
// @access  Private (admin)
exports.getSubscriptionStatus = async (req, res) => {
  try {
    const sub = await Subscription.findOne({ organizationId: req.user.organizationId });
    const org = await Organization.findById(req.user.organizationId);

    // Provide default fallback limits for Free plan
    const maxSims = org.plan === 'free' ? 5 : PLAN_LIMITS[org.plan]?.maxSimulations || 5;
    const mUsers = org.plan === 'free' ? 10 : PLAN_LIMITS[org.plan]?.maxUsers || 10;

    res.status(200).json({
      success: true,
      data: {
        subscription: sub,
        plan: org?.plan || 'free',
        simulationsUsed: org?.simulationsUsed || 0,
        maxSimulations: maxSims,
        maxUsers: mUsers,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || null // Safely pass public key idea to frontend
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Razorpay webhook handler
// @route   POST /api/billing/webhook
// @access  Public
exports.handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(200).json({ success: true, message: 'Webhook monitoring disabled' });
    }

    const signature = req.headers['x-razorpay-signature'];
    const bodyString = JSON.stringify(req.body); // Express parsed JSON

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(bodyString)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).send('Invalid webhook signature');
    }

    const event = req.body;
    
    // Handle specific subscription events
    if (event.event === 'subscription.charged' || event.event === 'subscription.activated') {
      const subInfo = event.payload.subscription.entity;
      await Subscription.findOneAndUpdate(
        { razorpaySubscriptionId: subInfo.id },
        {
          status: 'active',
          currentPeriodStart: new Date(subInfo.current_start * 1000),
          currentPeriodEnd: new Date(subInfo.current_end * 1000)
        }
      );
    } else if (event.event === 'subscription.halted' || event.event === 'subscription.cancelled') {
        const subInfo = event.payload.subscription.entity;
        
        const sub = await Subscription.findOneAndUpdate(
          { razorpaySubscriptionId: subInfo.id },
          { status: subInfo.status === 'cancelled' ? 'cancelled' : 'halted' }
        );

        if (sub) {
          // Downgrade org plan to free
          await Organization.findByIdAndUpdate(sub.organizationId, {
            plan: 'free',
            maxSimulations: 5,
            maxUsers: 10
          });
        }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ success: false });
  }
};
