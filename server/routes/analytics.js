const router = require('express').Router();
const { getOverviewStats, getDepartmentStats, getHourlyStats, getPriorityStats } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/overview', protect, authorize('admin'), getOverviewStats);
router.get('/departments', protect, authorize('admin'), getDepartmentStats);
router.get('/hourly', protect, authorize('admin'), getHourlyStats);
router.get('/priority', protect, authorize('admin'), getPriorityStats);

module.exports = router;
