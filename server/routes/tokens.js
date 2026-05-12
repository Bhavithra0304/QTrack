const router = require('express').Router();
const { generateToken, getMyTokens, getTokenById, getDepartmentQueue, callNextToken, updateTokenStatus, cancelToken } = require('../controllers/tokenController');
const { protect, authorize } = require('../middleware/auth');

router.post('/generate', protect, generateToken);
router.get('/my', protect, getMyTokens);
router.get('/:id', protect, getTokenById);
router.get('/queue/:departmentId', protect, getDepartmentQueue);
router.post('/call-next', protect, authorize('staff', 'admin'), callNextToken);
router.put('/:id/status', protect, authorize('staff', 'admin'), updateTokenStatus);
router.put('/:id/cancel', protect, cancelToken);

module.exports = router;
