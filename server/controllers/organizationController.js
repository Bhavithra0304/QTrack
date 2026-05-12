const Organization = require('../models/Organization');

const getOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.find({ isActive: true }).populate('createdBy', 'name');
    res.json(orgs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOrganization = async (req, res) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) return res.status(404).json({ message: 'Organization not found' });
    res.json(org);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createOrganization = async (req, res) => {
  try {
    const org = await Organization.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(org);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateOrganization = async (req, res) => {
  try {
    const org = await Organization.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!org) return res.status(404).json({ message: 'Organization not found' });
    res.json(org);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteOrganization = async (req, res) => {
  try {
    await Organization.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Organization deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getOrganizations, getOrganization, createOrganization, updateOrganization, deleteOrganization };
