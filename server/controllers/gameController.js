const GameProgress = require('../models/GameProgress');

// Get current progress for the authenticated user
exports.getProgress = async (req, res) => {
  try {
    let progress = await GameProgress.findOne({ user: req.user.id });

    // If no progress exists for this user, create a default one
    if (!progress) {
      progress = await GameProgress.create({
        user: req.user.id,
        xp: 0,
        level: 1,
        badges: [],
        streakCount: 0,
        completedChallenges: [],
        dailyHistory: {},
        stats: {
          phishingCorrect: 0,
          passwordsTested: 0,
          scenariosCompleted: 0,
          hacksSpotted: 0,
          incidentsResolved: 0,
          labsCompleted: 0,
          breachesChecked: 0
        }
      });
    }

    res.json(progress);
  } catch (err) {
    console.error('Error fetching game progress:', err);
    res.status(500).json({ message: 'Server error fetching game progress' });
  }
};

// Update entire game progress document (suitable for client-side batch updates)
exports.updateProgress = async (req, res) => {
  try {
    const { xp, level, badges, streakCount, lastActiveDate, securityScore, stats, completedChallenges, dailyHistory } = req.body;

    let progress = await GameProgress.findOne({ user: req.user.id });

    if (!progress) {
      progress = new GameProgress({
        user: req.user.id
      });
    }

    // Update fields if they are provided in the request body
    if (xp !== undefined) progress.xp = xp;
    if (level !== undefined) progress.level = level;
    if (badges !== undefined) progress.badges = badges;
    if (streakCount !== undefined) progress.streakCount = streakCount;
    if (lastActiveDate !== undefined) progress.lastActiveDate = lastActiveDate;
    if (securityScore !== undefined) progress.securityScore = securityScore;
    if (stats !== undefined) progress.stats = stats;
    if (completedChallenges !== undefined) progress.completedChallenges = completedChallenges;
    if (dailyHistory !== undefined) progress.dailyHistory = dailyHistory;

    await progress.save();

    res.json(progress);
  } catch (err) {
    console.error('Error updating game progress:', err);
    res.status(500).json({ message: 'Server error updating game progress' });
  }
};
