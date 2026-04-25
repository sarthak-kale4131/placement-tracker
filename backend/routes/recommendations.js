const express = require('express');
const router = express.Router();
const recController = require('../controllers/recommendationController');
const auth = require('../middleware/auth');

router.get('/:id', auth, recController.getRecommendations);
router.get('/', auth, recController.getRecommendations);

module.exports = router;
