const Counter = require('../models/Counter');

const getCounters = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.department) filter.department = req.query.department;
    if (req.query.organization) filter.organization = req.query.organization;
    const counters = await Counter.find(filter)
      .populate('assignedStaff', 'name email')
      .populate('currentToken', 'tokenNumber status')
      .populate('department', 'name');
    res.json(counters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createCounter = async (req, res) => {
  try {
    const counter = await Counter.create(req.body);
    res.status(201).json(counter);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateCounter = async (req, res) => {
  try {
    const counter = await Counter.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignedStaff', 'name');
    if (!counter) return res.status(404).json({ message: 'Counter not found' });
    res.json(counter);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteCounter = async (req, res) => {
  try {
    await Counter.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Counter deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCounters, createCounter, updateCounter, deleteCounter };
