/**
 * AI Insight Generator
 * Generates human-readable security insights based on analytics data.
 * Uses rule-based analysis to produce actionable recommendations.
 */

const generateInsights = (acceptanceRate, avgRiskScore, deviceBreakdown, totalEvents) => {
  const insights = [];
  const avgRisk = avgRiskScore?.[0]?.avg || 0;

  // Insight 1: Overall risk assessment
  if (avgRisk >= 70) {
    insights.push({
      type: 'critical',
      icon: '🚨',
      title: 'Critical Security Risk Detected',
      message: `Your organization's average risk score is ${Math.round(avgRisk)}/100. Users are highly vulnerable to phishing attacks and social engineering. Immediate security training is recommended.`,
      action: 'Schedule mandatory cybersecurity awareness training for all team members.'
    });
  } else if (avgRisk >= 50) {
    insights.push({
      type: 'warning',
      icon: '⚠️',
      title: 'Elevated Risk Level',
      message: `Average risk score of ${Math.round(avgRisk)}/100 indicates that many users are accepting permission requests without careful consideration.`,
      action: 'Consider implementing weekly security awareness reminders.'
    });
  } else if (avgRisk >= 25) {
    insights.push({
      type: 'info',
      icon: '📊',
      title: 'Moderate Security Awareness',
      message: `Your team shows moderate security awareness with an average risk score of ${Math.round(avgRisk)}/100. There is room for improvement.`,
      action: 'Continue regular simulation exercises to maintain awareness.'
    });
  } else if (totalEvents > 0) {
    insights.push({
      type: 'success',
      icon: '✅',
      title: 'Strong Security Culture',
      message: `Excellent! Your organization maintains a low risk score of ${Math.round(avgRisk)}/100. Most users are correctly identifying and denying suspicious permission requests.`,
      action: 'Keep up the great work and consider more advanced simulation scenarios.'
    });
  }

  // Insight 2: Acceptance pattern analysis
  const allowCount = acceptanceRate?.filter(a => a._id?.startsWith?.('allow')).reduce((sum, a) => sum + a.count, 0) || 0;
  const denyCount = acceptanceRate?.filter(a => a._id?.startsWith?.('deny')).reduce((sum, a) => sum + a.count, 0) || 0;
  const total = allowCount + denyCount;

  if (total > 0) {
    const acceptRate = (allowCount / total) * 100;
    if (acceptRate > 70) {
      insights.push({
        type: 'critical',
        icon: '🎯',
        title: 'High Permission Acceptance Rate',
        message: `${Math.round(acceptRate)}% of users are granting permissions. This indicates a lack of critical thinking when encountering permission requests.`,
        action: 'Implement a mandatory "Think Before You Click" campaign.'
      });
    } else if (acceptRate > 40) {
      insights.push({
        type: 'warning',
        icon: '📈',
        title: 'Permission Acceptance Trending Up',
        message: `${Math.round(acceptRate)}% permission acceptance rate detected. While not critical, this trend should be monitored.`,
        action: 'Run additional simulation exercises targeting the types of permissions being accepted.'
      });
    }
  }

  // Insight 3: Device-specific risk
  const mobileData = deviceBreakdown?.find(d => d._id === 'mobile');
  const desktopData = deviceBreakdown?.find(d => d._id === 'desktop');

  if (mobileData && desktopData) {
    const mobileRisk = mobileData.avgRisk || 0;
    const desktopRisk = desktopData.avgRisk || 0;

    if (mobileRisk > desktopRisk + 15) {
      insights.push({
        type: 'warning',
        icon: '📱',
        title: 'Mobile Users at Higher Risk',
        message: `Mobile users show ${Math.round(mobileRisk - desktopRisk)} points higher risk than desktop users. Users tend to be less cautious on mobile devices.`,
        action: 'Create mobile-specific security awareness content highlighting risks of granting permissions on phones.'
      });
    }
  }

  // Insight 4: Volume analysis
  if (totalEvents < 10) {
    insights.push({
      type: 'info',
      icon: '📋',
      title: 'More Data Needed',
      message: 'Not enough simulation data to generate comprehensive insights. Run more simulations to get detailed risk analysis.',
      action: 'Send simulation links to at least 20 team members for meaningful analytics.'
    });
  }

  return insights;
};

module.exports = { generateInsights };
