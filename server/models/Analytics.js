const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  date: { type: Date, required: true },
  totalTokens: { type: Number, default: 0 },
  completedTokens: { type: Number, default: 0 },
  skippedTokens: { type: Number, default: 0 },
  cancelledTokens: { type: Number, default: 0 },
  avgWaitTime: { type: Number, default: 0 },
  peakHour: { type: Number }, // 0-23
  hourlyData: [{
    hour: Number,
    count: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('Analytics', analyticsSchema);
