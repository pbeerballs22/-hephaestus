const { Router } = require('express');
const store = require('../models/store');

const router = Router();
const COLLECTION = 'trainingMaterials';

// GET /api/training-materials
router.get('/', (req, res) => {
  let materials = store.getAll(COLLECTION);

  const { type, tier, team, search } = req.query;
  if (type) materials = materials.filter((m) => m.type === type);
  if (tier) materials = materials.filter((m) => m.tier === tier);
  if (team) materials = materials.filter((m) => m.teams.includes(team));
  if (search) {
    const s = search.toLowerCase();
    materials = materials.filter((m) =>
      m.title.toLowerCase().includes(s) ||
      m.category.toLowerCase().includes(s) ||
      m.topics.some((t) => t.toLowerCase().includes(s))
    );
  }

  res.json({ data: materials, total: materials.length });
});

// GET /api/training-materials/:id
router.get('/:id', (req, res) => {
  const material = store.getById(COLLECTION, req.params.id);
  if (!material) return res.status(404).json({ error: 'Training material not found' });
  res.json({ data: material });
});

// POST /api/training-materials
router.post('/', (req, res) => {
  const { title, type, category, duration, tier, teams, topics } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const material = store.create(COLLECTION, {
    id: req.body.id || `TRN${String(store.count(COLLECTION) + 1).padStart(3, '0')}`,
    title,
    type: type || 'module',
    category: category || 'General',
    duration: duration || 30,
    lastUpdated: new Date().toISOString().split('T')[0],
    tier: tier || 'tier1',
    teams: teams || ['customer'],
    topics: topics || [],
    completionRate: 0,
    version: '1.0',
  });

  res.status(201).json({ data: material });
});

// PUT /api/training-materials/:id
router.put('/:id', (req, res) => {
  const updated = store.update(COLLECTION, req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Training material not found' });
  res.json({ data: updated });
});

// DELETE /api/training-materials/:id
router.delete('/:id', (req, res) => {
  const deleted = store.delete(COLLECTION, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Training material not found' });
  res.json({ success: true });
});

module.exports = router;
