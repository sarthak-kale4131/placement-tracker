const express = require('express');
const router = express.Router();
const jimmieController = require('../controllers/jimmieController');
const auth = require('../middleware/auth');

router.post('/', auth, jimmieController.processQuery);

module.exports = router;
