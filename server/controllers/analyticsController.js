const TrackingEvent = require('../models/TrackingEvent');
const Simulation = require('../models/Simulation');
const { generateInsights } = require('../services/insightGenerator');

// @desc    Get aggregate analytics for an organization
// @route   GET /api/analytics
// @access  Private (admin)
exports.getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, simulationId } = req.query;

    const org = await require('../models/Organization').findById(req.user.organizationId);

    // Get all simulations for this org
    const simulations = await Simulation.find({ organizationId: req.user.organizationId });
    const simIds = simulationId ? [simulationId] : simulations.map(s => s._id);

    // Build date filter
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = { simulationId: { $in: simIds } };
    if (Object.keys(dateFilter).length) matchStage.createdAt = dateFilter;

    // Permission acceptance rate
    const acceptanceRate = await TrackingEvent.aggregate([
      { $match: { ...matchStage, action: { $ne: 'view' } } },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]);

    // Risk score distribution
    const riskDistribution = await TrackingEvent.aggregate([
      { $match: { ...matchStage, action: { $ne: 'view' } } },
      {
        $bucket: {
          groupBy: '$riskScore',
          boundaries: [0, 20, 40, 60, 80, 100],
          default: 100,
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    // Daily trends (last 30 days)
    const trends = await TrackingEvent.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            action: '$action'
          },
          count: { $sum: 1 },
          avgRisk: { $avg: '$riskScore' },
          avgResponseTime: { $avg: '$responseTimeMs' }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    // Device breakdown
    const deviceBreakdown = await TrackingEvent.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$deviceType',
          count: { $sum: 1 },
          avgRisk: { $avg: '$riskScore' }
        }
      }
    ]);

    // Recent activity log
    const recentActivity = await TrackingEvent.find(matchStage)
      .sort('-createdAt')
      .limit(50)
      .populate('simulationId', 'title type');

    // Overall stats
    const totalEvents = await TrackingEvent.countDocuments(matchStage);
    const avgRiskScore = await TrackingEvent.aggregate([
      { $match: { ...matchStage, action: { $ne: 'view' } } },
      { $group: { _id: null, avg: { $avg: '$riskScore' } } }
    ]);

    // AI Insights (Pro only)
    let insights = [];
    if (org.plan === 'pro') {
      insights = generateInsights(acceptanceRate, avgRiskScore, deviceBreakdown, totalEvents);
    }

    res.status(200).json({
      success: true,
      data: {
        plan: org.plan,
        acceptanceRate,
        riskDistribution: org.plan === 'pro' ? riskDistribution : [],
        trends,
        deviceBreakdown: org.plan === 'pro' ? deviceBreakdown : [],
        recentActivity,
        totalEvents,
        avgRiskScore: avgRiskScore[0]?.avg || 0,
        totalSimulations: simulations.length,
        insights
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get leaderboard (awareness rankings)
// @route   GET /api/analytics/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res) => {
  try {
    const simulations = await Simulation.find({ organizationId: req.user.organizationId });
    const simIds = simulations.map(s => s._id);

    const leaderboard = await TrackingEvent.aggregate([
      { $match: { simulationId: { $in: simIds }, action: { $ne: 'view' } } },
      {
        $group: {
          _id: '$sessionId',
          totalActions: { $sum: 1 },
          avgRiskScore: { $avg: '$riskScore' },
          denials: {
            $sum: { $cond: [{ $regexMatch: { input: '$action', regex: /^deny/ } }, 1, 0] }
          },
          allows: {
            $sum: { $cond: [{ $regexMatch: { input: '$action', regex: /^allow/ } }, 1, 0] }
          },
          lastActivity: { $max: '$createdAt' }
        }
      },
      {
        $addFields: {
          awarenessScore: {
            $multiply: [
              { $divide: ['$denials', { $max: ['$totalActions', 1] }] },
              100
            ]
          }
        }
      },
      { $sort: { awarenessScore: -1 } },
      { $limit: 50 }
    ]);

    res.status(200).json({ success: true, data: leaderboard });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
