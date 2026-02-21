const { Router } = require('express');
const { TIER_DEFINITIONS, TEAM_TYPES, ARTICLE_CATEGORIES, TRAINING_TYPES, SIERRA_CONFIG } = require('../models/constants');

const router = Router();

// GET /api/config - Return all shared constants so the client doesn't hard-code them
router.get('/', (req, res) => {
  res.json({
    data: {
      tierDefinitions: TIER_DEFINITIONS,
      teamTypes: TEAM_TYPES,
      articleCategories: ARTICLE_CATEGORIES,
      trainingTypes: TRAINING_TYPES,
      sierraConfig: SIERRA_CONFIG,
    },
  });
});

module.exports = router;
