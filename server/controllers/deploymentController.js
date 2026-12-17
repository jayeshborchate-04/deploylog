const mongoose = require('mongoose');
const Deployment = require('../models/Deployment');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/deployments?environment=&status=&search=&page=&limit=
exports.list = async (req, res, next) => {
  try {
    const { environment, status, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const filter = { user: req.user._id };
    if (environment) filter.environment = environment;
    if (status) filter.status = status;
    if (search) filter.service = { $regex: escapeRegex(search), $options: 'i' };

    const [items, total] = await Promise.all([
      Deployment.find(filter).sort({ deployedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Deployment.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { service, environment, version, status, notes, deployedAt } = req.body;
    const deployment = await Deployment.create({
      service, environment, version, status, notes, deployedAt, user: req.user._id,
    });
    res.status(201).json(deployment);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const deployment = await Deployment.findOne({ _id: req.params.id, user: req.user._id });
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json(deployment);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const allowed = ['service', 'environment', 'version', 'status', 'notes', 'deployedAt'];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const deployment = await Deployment.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json(deployment);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const deployment = await Deployment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json({ message: 'Deployment deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/deployments/stats  -> totals by status, by environment, and overall success rate
exports.stats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const [byStatus, byEnvironment] = await Promise.all([
      Deployment.aggregate([{ $match: { user: userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Deployment.aggregate([{ $match: { user: userId } }, { $group: { _id: '$environment', count: { $sum: 1 } } }]),
    ]);

    const toMap = (rows) => rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});
    const status = toMap(byStatus);
    const total = Object.values(status).reduce((a, b) => a + b, 0);
    const finished = total - (status['in-progress'] || 0);
    const successRate = finished ? Math.round(((status.success || 0) / finished) * 100) : 0;

    res.json({ total, successRate, byStatus: status, byEnvironment: toMap(byEnvironment) });
  } catch (err) {
    next(err);
  }
};
