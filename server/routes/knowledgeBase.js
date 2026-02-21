const { Router } = require('express');
const store = require('../models/store');
const { v4: uuidv4 } = require('uuid');

const router = Router();
const COLLECTION = 'knowledgeBase';

// GET /api/knowledge-base
router.get('/', (req, res) => {
  let articles = store.getAll(COLLECTION);

  // Optional filters
  const { category, tier, team, search } = req.query;
  if (category) articles = articles.filter((a) => a.category === category);
  if (tier) articles = articles.filter((a) => a.tier === tier);
  if (team) articles = articles.filter((a) => a.teams.includes(team));
  if (search) {
    const s = search.toLowerCase();
    articles = articles.filter((a) => a.title.toLowerCase().includes(s) || a.category.toLowerCase().includes(s));
  }

  res.json({ data: articles, total: articles.length });
});

// GET /api/knowledge-base/:id
router.get('/:id', (req, res) => {
  const article = store.getById(COLLECTION, req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found' });
  res.json({ data: article });
});

// POST /api/knowledge-base
router.post('/', (req, res) => {
  const { title, category, tier, teams, lastUpdated } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const article = store.create(COLLECTION, {
    id: req.body.id || `KB${String(store.count(COLLECTION) + 1).padStart(3, '0')}`,
    title,
    category: category || 'App Features',
    tier: tier || 'tier1',
    teams: teams || ['customer'],
    lastUpdated: lastUpdated || new Date().toISOString().split('T')[0],
  });

  res.status(201).json({ data: article });
});

// PUT /api/knowledge-base/:id
router.put('/:id', (req, res) => {
  const updated = store.update(COLLECTION, req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Article not found' });
  res.json({ data: updated });
});

// DELETE /api/knowledge-base/:id
router.delete('/:id', (req, res) => {
  const deleted = store.delete(COLLECTION, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Article not found' });
  res.json({ success: true });
});

module.exports = router;
