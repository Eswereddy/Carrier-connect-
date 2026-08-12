const asyncHandler = require('../middleware/asyncHandler');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @route GET /api/recruiter/stats
const getRecruiterStats = asyncHandler(async (req, res) => {
  const jobIds = await Job.find({ postedBy: req.user._id }).distinct('_id');
  const [totalPosted, totalApplicants] = await Promise.all([
    Job.countDocuments({ postedBy: req.user._id }),
    Application.countDocuments({ job: { $in: jobIds } }),
  ]);
  res.json({ success: true, totalPosted, totalApplicants });
});

// @route GET /api/recruiter/jobs
const getRecruiterJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
});

module.exports = { getRecruiterStats, getRecruiterJobs };
