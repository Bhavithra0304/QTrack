const Token = require('../models/Token');
const Department = require('../models/Department');
const Counter = require('../models/Counter');

// Priority weight for sorting
const PRIORITY_WEIGHT = { emergency: 0, vip: 1, normal: 2 };

const generateTokenNumber = async (department) => {
  const dept = await Department.findById(department);
  dept.currentTokenNumber += 1;
  await dept.save();
  return `${dept.prefix}${String(dept.currentTokenNumber).padStart(3, '0')}`;
};

const getQueuePosition = async (tokenId, departmentId) => {
  const token = await Token.findById(tokenId);
  if (!token || token.status !== 'waiting') return 0;

  const waitingTokens = await Token.find({
    department: departmentId,
    status: 'waiting',
    createdAt: { $lte: token.createdAt }
  }).sort({ priority: 1, createdAt: 1 });

  // Sort by priority weight then creation time
  const sorted = waitingTokens.sort((a, b) => {
    const pw = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (pw !== 0) return pw;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

  return sorted.findIndex(t => t._id.toString() === tokenId.toString()) + 1;
};

const calculateETA = async (departmentId, position) => {
  const dept = await Department.findById(departmentId);
  const activeCounters = await Counter.countDocuments({
    department: departmentId,
    status: { $in: ['open', 'busy'] },
    isActive: true
  });

  const counters = Math.max(activeCounters, 1);
  return Math.ceil((position * dept.avgServiceTime) / counters);
};

const getQueueStats = async (departmentId) => {
  const [waiting, serving, completed] = await Promise.all([
    Token.countDocuments({ department: departmentId, status: 'waiting' }),
    Token.find({ department: departmentId, status: 'serving' }).populate('user', 'name'),
    Token.countDocuments({ department: departmentId, status: 'completed' })
  ]);

  const activeCounters = await Counter.countDocuments({
    department: departmentId,
    isActive: true,
    status: { $in: ['open', 'busy'] }
  });

  const dept = await Department.findById(departmentId);
  const eta = Math.ceil((waiting * dept.avgServiceTime) / Math.max(activeCounters, 1));

  return { waiting, serving, completed, activeCounters, avgServiceTime: dept.avgServiceTime, eta };
};

const getWaitingQueue = async (departmentId) => {
  const tokens = await Token.find({ department: departmentId, status: 'waiting' })
    .populate('user', 'name email')
    .sort({ createdAt: 1 });

  return tokens.sort((a, b) => {
    const pw = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (pw !== 0) return pw;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
};

module.exports = { generateTokenNumber, getQueuePosition, calculateETA, getQueueStats, getWaitingQueue };
