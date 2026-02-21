const { Router } = require('express');
const store = require('../models/store');

const router = Router();
const COLLECTION = 'sierraFlows';

// GET /api/sierra-flows
router.get('/', (req, res) => {
  let flows = store.getAll(COLLECTION);

  const { type, category, active, search } = req.query;
  if (type) flows = flows.filter((f) => f.type === type);
  if (category) flows = flows.filter((f) => f.category === category);
  if (active !== undefined) flows = flows.filter((f) => f.isActive === (active === 'true'));
  if (search) {
    const s = search.toLowerCase();
    flows = flows.filter((f) =>
      f.name.toLowerCase().includes(s) ||
      f.category.toLowerCase().includes(s) ||
      f.intents.some((i) => i.toLowerCase().includes(s))
    );
  }

  res.json({ data: flows, total: flows.length });
});

// GET /api/sierra-flows/:id
router.get('/:id', (req, res) => {
  const flow = store.getById(COLLECTION, req.params.id);
  if (!flow) return res.status(404).json({ error: 'Flow not found' });
  res.json({ data: flow });
});

// POST /api/sierra-flows
router.post('/', (req, res) => {
  const { name, type, category, intents } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const flow = store.create(COLLECTION, {
    id: req.body.id || `SRF${String(store.count(COLLECTION) + 1).padStart(3, '0')}`,
    name,
    type: type || 'faq',
    category: category || 'General',
    containmentRate: 0,
    avgSessionDuration: 0,
    handoffRate: 0,
    handoffQueue: 'customer_tier1',
    lastUpdated: new Date().toISOString().split('T')[0],
    intents: intents || [],
    isActive: true,
  });

  res.status(201).json({ data: flow });
});

// PUT /api/sierra-flows/:id
router.put('/:id', (req, res) => {
  const updated = store.update(COLLECTION, req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Flow not found' });
  res.json({ data: updated });
});

// DELETE /api/sierra-flows/:id
router.delete('/:id', (req, res) => {
  const deleted = store.delete(COLLECTION, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Flow not found' });
  res.json({ success: true });
});

module.exports = router;
