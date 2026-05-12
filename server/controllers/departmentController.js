const Department = require('../models/Department');

const getDepartments = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.organization) filter.organization = req.query.organization;
    const depts = await Department.find(filter).populate('organization', 'name type');
    res.json(depts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id).populate('organization', 'name');
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Department deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment };
