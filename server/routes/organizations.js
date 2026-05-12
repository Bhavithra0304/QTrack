const router = require('express').Router();
const { getOrganizations, getOrganization, createOrganization, updateOrganization, deleteOrganization } = require('../controllers/organizationController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getOrganizations);
router.get('/:id', getOrganization);
router.post('/', protect, authorize('admin'), createOrganization);
router.put('/:id', protect, authorize('admin'), updateOrganization);
router.delete('/:id', protect, authorize('admin'), deleteOrganization);

module.exports = router;
