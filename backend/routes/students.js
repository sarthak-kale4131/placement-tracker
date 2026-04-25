const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/profile', auth, roleCheck('student'), studentController.getProfile);
router.put('/profile', auth, roleCheck('student'), studentController.updateProfile);
router.get('/all', auth, roleCheck('admin', 'recruiter'), studentController.getAllStudents);
router.get('/leaderboard', auth, studentController.getLeaderboard);
router.put('/test-scores', auth, roleCheck('student'), studentController.updateTestScores);

module.exports = router;
