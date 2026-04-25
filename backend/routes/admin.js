const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/at-risk', auth, roleCheck('admin'), adminController.getAtRisk);
router.get('/analytics', auth, roleCheck('admin'), adminController.getAnalytics);
router.get('/users', auth, roleCheck('admin'), adminController.getAllUsers);
router.delete('/users/:id', auth, roleCheck('admin'), adminController.deleteUser);

module.exports = router;
