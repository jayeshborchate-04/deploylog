const mongoose = require('mongoose');

const ENVIRONMENTS = ['development', 'staging', 'production'];
const STATUSES = ['in-progress', 'success', 'failed', 'rolled-back'];

const deploymentSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, trim: true, maxlength: 80 },
    environment: { type: String, enum: ENVIRONMENTS, required: true },
    version: { type: String, required: true, trim: true, maxlength: 40 },
    status: { type: String, enum: STATUSES, default: 'in-progress' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    deployedAt: { type: Date, default: Date.now },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

deploymentSchema.index({ user: 1, deployedAt: -1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
module.exports.ENVIRONMENTS = ENVIRONMENTS;
module.exports.STATUSES = STATUSES;
