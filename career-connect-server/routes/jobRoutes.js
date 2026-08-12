const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleSaveJob,
  applyToJob,
  getApplicantsForJob,
} = require('../controllers/jobController');

router.get('/', getJobs);
router.post('/', protect, authorize('recruiter'), createJob);
router.get('/:id', getJobById);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);

router.post('/:id/save', protect, authorize('jobseeker'), toggleSaveJob);
router.post('/:id/apply', protect, authorize('jobseeker'), applyToJob);
router.get('/:jobId/applicants', protect, authorize('recruiter', 'admin'), getApplicantsForJob);

module.exports = router;
