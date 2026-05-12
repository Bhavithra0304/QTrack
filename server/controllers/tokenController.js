const Token = require('../models/Token');
const Counter = require('../models/Counter');
const Analytics = require('../models/Analytics');
const { generateTokenNumber, getQueuePosition, calculateETA, getQueueStats, getWaitingQueue } = require('../services/queueService');

const generateToken = async (req, res) => {
  try {
    const { department, organization, priority } = req.body;
    const tokenNumber = await generateTokenNumber(department);

    const token = await Token.create({
      tokenNumber, department, organization,
      user: req.user._id,
      priority: priority || 'normal',
      status: 'waiting'
    });

    const position = await getQueuePosition(token._id, department);
    const eta = await calculateETA(department, position);

    token.position = position;
    token.estimatedWaitTime = eta;
    await token.save();

    const populated = await Token.findById(token._id)
      .populate('department', 'name prefix avgServiceTime')
      .populate('organization', 'name')
      .populate('user', 'name email');

    // Emit real-time update
    const stats = await getQueueStats(department);
    req.io.to(`queue-${department}`).emit('queue-update', { type: 'new-token', stats, token: populated });

    res.status(201).json({ ...populated.toObject(), position, estimatedWaitTime: eta });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ user: req.user._id })
      .populate('department', 'name prefix')
      .populate('organization', 'name')
      .sort({ createdAt: -1 });
    res.json(tokens);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTokenById = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id)
      .populate('department', 'name prefix avgServiceTime')
      .populate('organization', 'name')
      .populate('user', 'name email')
      .populate('counter', 'name');
    if (!token) return res.status(404).json({ message: 'Token not found' });

    let position = 0, eta = 0;
    if (token.status === 'waiting') {
      position = await getQueuePosition(token._id, token.department._id);
      eta = await calculateETA(token.department._id, position);
    }

    res.json({ ...token.toObject(), position, estimatedWaitTime: eta });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDepartmentQueue = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const queue = await getWaitingQueue(departmentId);
    const stats = await getQueueStats(departmentId);
    const serving = await Token.find({ department: departmentId, status: 'serving' })
      .populate('user', 'name').populate('counter', 'name');
    res.json({ queue, stats, serving });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const callNextToken = async (req, res) => {
  try {
    const { counterId } = req.body;
    const counter = await Counter.findById(counterId);
    if (!counter) return res.status(404).json({ message: 'Counter not found' });

    // Complete current token if any
    if (counter.currentToken) {
      await Token.findByIdAndUpdate(counter.currentToken, {
        status: 'completed', completedAt: new Date()
      });
    }

    // Get next token by priority
    const queue = await getWaitingQueue(counter.department);
    if (!queue.length) {
      counter.currentToken = null;
      counter.status = 'open';
      await counter.save();
      const stats = await getQueueStats(counter.department);
      req.io.to(`queue-${counter.department}`).emit('queue-update', { type: 'queue-empty', stats });
      return res.json({ message: 'No tokens in queue', stats });
    }

    const nextToken = queue[0];
    nextToken.status = 'serving';
    nextToken.servedAt = new Date();
    nextToken.counter = counterId;
    await nextToken.save();

    counter.currentToken = nextToken._id;
    counter.status = 'busy';
    await counter.save();

    // Update analytics
    const today = new Date(); today.setHours(0, 0, 0, 0);
    await Analytics.findOneAndUpdate(
      { department: counter.department, date: today },
      { $inc: { totalTokens: 1 }, organization: counter.organization },
      { upsert: true }
    );

    const stats = await getQueueStats(counter.department);
    const populated = await Token.findById(nextToken._id)
      .populate('user', 'name').populate('counter', 'name');

    req.io.to(`queue-${counter.department}`).emit('queue-update', {
      type: 'next-called', token: populated, stats
    });

    res.json({ token: populated, stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateTokenStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: 'Token not found' });

    token.status = status;
    if (notes) token.notes = notes;
    if (status === 'completed') {
      token.completedAt = new Date();
      // Update analytics
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const waitTime = token.servedAt
        ? Math.round((token.completedAt - token.servedAt) / 60000)
        : 0;
      await Analytics.findOneAndUpdate(
        { department: token.department, date: today },
        { $inc: { completedTokens: 1, avgWaitTime: waitTime }, organization: token.organization },
        { upsert: true }
      );
      // Free counter
      if (token.counter) {
        await Counter.findByIdAndUpdate(token.counter, { currentToken: null, status: 'open' });
      }
    }
    if (status === 'skipped') {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      await Analytics.findOneAndUpdate(
        { department: token.department, date: today },
        { $inc: { skippedTokens: 1 }, organization: token.organization },
        { upsert: true }
      );
      if (token.counter) {
        await Counter.findByIdAndUpdate(token.counter, { currentToken: null, status: 'open' });
      }
    }
    await token.save();

    const stats = await getQueueStats(token.department);
    req.io.to(`queue-${token.department}`).emit('queue-update', { type: 'status-update', token, stats });

    res.json(token);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const cancelToken = async (req, res) => {
  try {
    const token = await Token.findOne({ _id: req.params.id, user: req.user._id });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (!['waiting'].includes(token.status))
      return res.status(400).json({ message: 'Cannot cancel this token' });

    token.status = 'cancelled';
    await token.save();

    const stats = await getQueueStats(token.department);
    req.io.to(`queue-${token.department}`).emit('queue-update', { type: 'cancelled', stats });

    res.json({ message: 'Token cancelled', token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { generateToken, getMyTokens, getTokenById, getDepartmentQueue, callNextToken, updateTokenStatus, cancelToken };
