const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getRecruiterStats, getRecruiterJobs } = require('../controllers/recruiterController');

router.use(protect, authorize('recruiter'));
router.get('/stats', getRecruiterStats);
router.get('/jobs', getRecruiterJobs);

module.exports = router;
