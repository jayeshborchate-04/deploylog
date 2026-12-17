const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const deploymentRoutes = require('./routes/deployments');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/deployments', deploymentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
