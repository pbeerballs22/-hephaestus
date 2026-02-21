const express = require('express');
const cors = require('cors');
const config = require('./config');
const seed = require('./seed/seed');
const errorHandler = require('./middleware/errorHandler');

// Route modules
const configRoutes = require('./routes/config');
const knowledgeBaseRoutes = require('./routes/knowledgeBase');
const trainingMaterialsRoutes = require('./routes/trainingMaterials');
const sierraFlowsRoutes = require('./routes/sierraFlows');
const wfmProjectionsRoutes = require('./routes/wfmProjections');
const analysesRoutes = require('./routes/analyses');

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '5mb' })); // PRDs can be large

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------
app.use('/api/config', configRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/training-materials', trainingMaterialsRoutes);
app.use('/api/sierra-flows', sierraFlowsRoutes);
app.use('/api/wfm-projections', wfmProjectionsRoutes);
app.use('/api/analyses', analysesRoutes);

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
seed(); // Load seed data into the in-memory store

app.listen(config.port, () => {
  console.log(`\n🔥 Hephaestus API running at http://localhost:${config.port}`);
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Client URL:  ${config.clientUrl}\n`);
});

module.exports = app;
