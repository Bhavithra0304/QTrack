const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  description: { type: String },
  avgServiceTime: { type: Number, default: 10 }, // minutes
  prefix: { type: String, required: true, uppercase: true, maxlength: 2 },
  isActive: { type: Boolean, default: true },
  currentTokenNumber: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
