const { Router } = require('express');
const store = require('../models/store');
const { analyzePRD } = require('../services/analysisEngine');

const router = Router();
const COLLECTION = 'analyses';

// POST /api/analyses - Run a new PRD analysis
router.post('/', (req, res) => {
  const { prdText } = req.body;
  if (!prdText || !prdText.trim()) {
    return res.status(400).json({ error: 'prdText is required' });
  }

  try {
    // Gather current data from the store
    const knowledgeBase = store.getAll('knowledgeBase');
    const trainingMaterials = store.getAll('trainingMaterials');
    const wfmProjections = store.getAll('wfmProjections')[0] || null;
    const sierraFlows = store.getAll('sierraFlows');

    // Run the analysis
    const analysis = analyzePRD(prdText, knowledgeBase, trainingMaterials, wfmProjections, sierraFlows);

    // Persist the result
    store.create(COLLECTION, analysis);

    res.status(201).json({ data: analysis });
  } catch (err) {
    console.error('Analysis failed:', err);
    res.status(500).json({ error: 'Analysis engine error', details: err.message });
  }
});

// GET /api/analyses - List all past analyses
router.get('/', (req, res) => {
  const analyses = store.getAll(COLLECTION);
  // Return summaries (without full details to keep responses light)
  const summaries = analyses.map(({ id, createdAt, productName, launchDate, summary, features, impactedTeams, actionItems }) => ({
    id, createdAt, productName, launchDate, summary: summary?.substring(0, 200),
    featureCount: features?.length || 0,
    impactedTeams,
    actionItemCount: actionItems?.length || 0,
  }));
  res.json({ data: summaries, total: summaries.length });
});

// GET /api/analyses/:id - Get full analysis details
router.get('/:id', (req, res) => {
  const analysis = store.getById(COLLECTION, req.params.id);
  if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
  res.json({ data: analysis });
});

// DELETE /api/analyses/:id
router.delete('/:id', (req, res) => {
  const deleted = store.delete(COLLECTION, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Analysis not found' });
  res.json({ success: true });
});

module.exports = router;
