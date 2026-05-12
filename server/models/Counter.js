const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  currentToken: { type: mongoose.Schema.Types.ObjectId, ref: 'Token', default: null },
  isActive: { type: Boolean, default: true },
  status: { type: String, enum: ['open', 'closed', 'busy'], default: 'open' }
}, { timestamps: true });

module.exports = mongoose.model('Counter', counterSchema);
