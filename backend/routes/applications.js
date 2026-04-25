const express = require('express');
const router = express.Router();
const appController = require('../controllers/applicationController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/apply', auth, roleCheck('student'), appController.apply);
router.get('/my', auth, roleCheck('student'), appController.getMyApplications);
router.get('/company/:company_id', auth, roleCheck('recruiter', 'admin'), appController.getCompanyApplications);
router.get('/recruiter/all', auth, roleCheck('recruiter', 'admin'), appController.getRecruiterApplications);
router.put('/:id/status', auth, roleCheck('recruiter', 'admin'), appController.updateStatus);

module.exports = router;
