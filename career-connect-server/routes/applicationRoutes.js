const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMyApplications, updateApplicationStatus } = require('../controllers/applicationController');

router.get('/me', protect, authorize('jobseeker'), getMyApplications);
router.put('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

module.exports = router;
