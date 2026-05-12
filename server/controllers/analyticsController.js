const Token = require('../models/Token');
const Organization = require('../models/Organization');
const Department = require('../models/Department');
const User = require('../models/User');
const Analytics = require('../models/Analytics');

const getOverviewStats = async (req, res) => {
  try {
    const [totalUsers, totalOrgs, totalDepts, totalTokens, completedTokens, waitingTokens] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Organization.countDocuments({ isActive: true }),
      Department.countDocuments({ isActive: true }),
      Token.countDocuments(),
      Token.countDocuments({ status: 'completed' }),
      Token.countDocuments({ status: 'waiting' })
    ]);

    const avgWaitData = await Token.aggregate([
      { $match: { status: 'completed', servedAt: { $exists: true }, completedAt: { $exists: true } } },
      { $project: { waitTime: { $subtract: ['$completedAt', '$servedAt'] } } },
      { $group: { _id: null, avg: { $avg: '$waitTime' } } }
    ]);

    const avgWaitTime = avgWaitData[0] ? Math.round(avgWaitData[0].avg / 60000) : 0;

    res.json({ totalUsers, totalOrgs, totalDepts, totalTokens, completedTokens, waitingTokens, avgWaitTime });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDepartmentStats = async (req, res) => {
  try {
    const stats = await Token.aggregate([
      { $group: { _id: '$department', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { name: '$dept.name', total: 1, completed: 1 } },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getHourlyStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const stats = await Token.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const hourly = Array.from({ length: 24 }, (_, i) => {
      const found = stats.find(s => s._id === i);
      return { hour: i, count: found ? found.count : 0 };
    });
    res.json(hourly);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPriorityStats = async (req, res) => {
  try {
    const stats = await Token.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getOverviewStats, getDepartmentStats, getHourlyStats, getPriorityStats };
