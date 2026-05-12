const router = require('express').Router();
const { getCounters, createCounter, updateCounter, deleteCounter } = require('../controllers/counterController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getCounters);
router.post('/', protect, authorize('admin'), createCounter);
router.put('/:id', protect, authorize('admin', 'staff'), updateCounter);
router.delete('/:id', protect, authorize('admin'), deleteCounter);

module.exports = router;
