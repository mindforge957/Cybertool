/**
 * Risk Scoring Engine
 * Calculates a risk score (0-100) based on user behavior during a simulation.
 * Higher scores indicate higher vulnerability to phishing/social engineering.
 */

/**
 * Calculate risk score based on action, response time, and device type
 * @param {string} action - The action taken (allow_camera, deny_camera, etc.)
 * @param {number} responseTimeMs - Time in milliseconds from page load to action
 * @param {string} deviceType - Type of device (desktop, mobile, tablet)
 * @returns {number} Risk score from 0-100
 */
const calculateRiskScore = (action, responseTimeMs, deviceType) => {
  let score = 0;

  // Factor 1: Action taken (40% weight)
  // Allowing permissions = high risk, denying = low risk
  if (action.startsWith('allow')) {
    score += 40;
  } else if (action.startsWith('deny')) {
    score += 5; // Small base score for engaging with the simulation
  } else if (action === 'view') {
    return 0; // Views don't get risk scores
  }

  // Factor 2: Response time (35% weight)
  // Faster acceptance = higher risk (user didn't think about it)
  if (action.startsWith('allow')) {
    if (responseTimeMs < 2000) {
      score += 35; // Very fast - didn't read warning
    } else if (responseTimeMs < 5000) {
      score += 25; // Fast - skimmed warning
    } else if (responseTimeMs < 10000) {
      score += 15; // Moderate - may have read warning
    } else if (responseTimeMs < 30000) {
      score += 8;  // Slow - likely read warning but still allowed
    } else {
      score += 3;  // Very slow - read everything, still allowed
    }
  } else {
    // For denials, faster response = more aware
    if (responseTimeMs < 3000) {
      score += 0;  // Quick denial = very aware
    } else if (responseTimeMs < 10000) {
      score += 3;  // Moderate denial
    } else {
      score += 8;  // Slow denial - took a while to decide
    }
  }

  // Factor 3: Device type (15% weight)
  // Mobile users tend to be more careless with permissions
  if (deviceType === 'mobile') {
    score += 15;
  } else if (deviceType === 'tablet') {
    score += 10;
  } else {
    score += 5;
  }

  // Factor 4: Permission type bonus (10% weight)
  // Camera access is more sensitive than location
  if (action.includes('camera')) {
    score += 10;
  } else if (action.includes('location')) {
    score += 7;
  }

  // Cap at 100
  return Math.min(Math.round(score), 100);
};

/**
 * Get risk level label from score
 * @param {number} score - Risk score (0-100)
 * @returns {string} Risk level label
 */
const getRiskLevel = (score) => {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Medium';
  if (score >= 20) return 'Low';
  return 'Minimal';
};

module.exports = { calculateRiskScore, getRiskLevel };
