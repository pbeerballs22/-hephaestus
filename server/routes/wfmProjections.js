const { Router } = require('express');
const store = require('../models/store');

const router = Router();
const COLLECTION = 'wfmProjections';

// GET /api/wfm-projections
router.get('/', (req, res) => {
  const projections = store.getAll(COLLECTION);
  // Return the default (or first) projection set
  res.json({ data: projections[0] || null });
});

// PUT /api/wfm-projections
router.put('/', (req, res) => {
  const existing = store.getAll(COLLECTION)[0];
  if (!existing) {
    const created = store.create(COLLECTION, { id: 'default', ...req.body });
    return res.json({ data: created });
  }
  const updated = store.update(COLLECTION, existing.id, req.body);
  res.json({ data: updated });
});

module.exports = router;
