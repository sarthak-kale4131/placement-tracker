const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, storyController.getAll);
router.get('/:id', auth, storyController.getOne);
router.post('/', auth, roleCheck('student'), storyController.create);
router.delete('/:id', auth, roleCheck('admin', 'student'), storyController.remove);

module.exports = router;
