const Razorpay = require('razorpay');

let razorpayInstance = null;

const getRazorpayInstance = () => {
  if (!razorpayInstance && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

// Plan configurations mapping locally
const PLAN_CONFIGS = {
  starter: {
    item: {
      name: "Starter Plan",
      amount: 79900, // Amount in paise (₹799)
      currency: "INR",
      description: "Up to 50 users, basic analytics"
    },
    period: "monthly",
    interval: 1
  },
  pro: {
    item: {
      name: "Pro Plan",
      amount: 199900, // Amount in paise (₹1999)
      currency: "INR",
      description: "Unlimited users, advanced analytics, PDF support"
    },
    period: "monthly",
    interval: 1
  }
};

/**
 * Ensures a Razorpay Plan exists for the given tier (starter/pro) and returns its ID
 */
const getOrCreatePlanId = async (tier) => {
  const rp = getRazorpayInstance();
  if (!rp) throw new Error("Razorpay not configured");
  
  const config = PLAN_CONFIGS[tier];
  if (!config) throw new Error("Invalid plan tier specified");

  // In production, you would typically store these Plan IDs in your .env or DB to avoid
  // hitting the Razorpay API listing every time. For this implementation, we will fetch
  // existing plans and use them if they match the name, otherwise create an active one.

  try {
    const plansResponse = await rp.plans.all({ count: 100 });
    const existingPlan = plansResponse.items?.find(p => p.item.name === config.item.name && p.item.amount === config.item.amount && p.item.active);

    if (existingPlan) {
      return existingPlan.id;
    }

    // Create a new plan if not found
    const newPlan = await rp.plans.create(config);
    return newPlan.id;
  } catch (error) {
    console.error("Razorpay Plan setup error:", error);
    throw new Error("Failed to configure billing plans on Razorpay");
  }
};

module.exports = {
  getRazorpayInstance,
  getOrCreatePlanId
};
