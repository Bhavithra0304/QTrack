const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  tokenNumber: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  counter: { type: mongoose.Schema.Types.ObjectId, ref: 'Counter', default: null },
  status: {
    type: String,
    enum: ['waiting', 'serving', 'completed', 'skipped', 'cancelled'],
    default: 'waiting'
  },
  priority: { type: String, enum: ['normal', 'vip', 'emergency'], default: 'normal' },
  position: { type: Number },
  estimatedWaitTime: { type: Number, default: 0 }, // minutes
  servedAt: { type: Date },
  completedAt: { type: Date },
  notes: { type: String }
}, { timestamps: true });

// Compound index to ensure unique token per department per day
tokenSchema.index({ department: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model('Token', tokenSchema);
