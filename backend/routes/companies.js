const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, companyController.getAll);
router.get('/hiring', auth, companyController.getHiring);
router.get('/:id', auth, companyController.getOne);
router.post('/', auth, roleCheck('recruiter', 'admin'), companyController.create);
router.put('/:id', auth, roleCheck('recruiter', 'admin'), companyController.update);
router.delete('/:id', auth, roleCheck('admin'), companyController.remove);

module.exports = router;
