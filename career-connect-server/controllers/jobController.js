const asyncHandler = require('../middleware/asyncHandler');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { emitToUser } = require('../socket');

// @route GET /api/jobs
// Query: keyword, location, jobType, minSalary, maxSalary, category, page, limit
const getJobs = asyncHandler(async (req, res) => {
  const {
    keyword,
    location,
    jobType,
    category,
    minSalary,
    maxSalary,
    page = 1,
    limit = 9,
  } = req.query;

  const query = { isActive: true };

  if (keyword) {
    query.$or = [
      { title: { $regex: keyword, $options: 'i' } },
      { 'company.name': { $regex: keyword, $options: 'i' } },
      { skills: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
    ];
  }
  if (location) query.location = { $regex: location, $options: 'i' };
  if (jobType) query.jobType = jobType;
  if (category) query.category = category;
  if (minSalary || maxSalary) {
    query['salaryRange.max'] = { $gte: Number(minSalary) || 0 };
    if (maxSalary) query['salaryRange.min'] = { $lte: Number(maxSalary) };
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Job.countDocuments(query),
  ]);

  res.json({
    success: true,
    jobs,
    count: jobs.length,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

// @route GET /api/jobs/:id
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  job.viewsCount += 1;
  await job.save();
  res.json({ success: true, job });
});

// @route POST /api/jobs (recruiter)
const createJob = asyncHandler(async (req, res) => {
  const recruiter = req.user;
  const job = await Job.create({
    ...req.body,
    company: {
      name: req.body?.company?.name || recruiter.company?.name || recruiter.name,
      logo: req.body?.company?.logo || recruiter.company?.logo || '',
    },
    postedBy: recruiter._id,
    source: 'internal',
  });
  res.status(201).json({ success: true, job });
});

// @route PUT /api/jobs/:id (recruiter - owner only)
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (String(job.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not own this job posting');
  }
  Object.assign(job, req.body);
  await job.save();
  res.json({ success: true, job });
});

// @route DELETE /api/jobs/:id (recruiter - owner, or admin)
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (String(job.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not own this job posting');
  }
  await job.deleteOne();
  await Application.deleteMany({ job: job._id });
  res.json({ success: true, message: 'Job removed' });
});

// @route POST /api/jobs/:id/save (jobseeker toggle)
const toggleSaveJob = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const jobId = req.params.id;
  const idx = user.savedJobs.findIndex((id) => String(id) === jobId);
  if (idx === -1) user.savedJobs.push(jobId);
  else user.savedJobs.splice(idx, 1);
  await user.save();
  res.json({ success: true, savedJobs: user.savedJobs });
});

// @route POST /api/jobs/:id/apply (jobseeker)
const applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job || !job.isActive) {
    res.status(404);
    throw new Error('Job not found or no longer accepting applications');
  }
  if (job.source === 'external') {
    res.status(400);
    throw new Error('This listing is from an external site — apply via the original posting');
  }

  const existing = await Application.findOne({ job: job._id, applicant: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You already applied to this job');
  }

  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    resume: req.user.resume || '',
    coverLetter: req.body.coverLetter || '',
  });

  job.applicationsCount += 1;
  await job.save();

  // Real-time: notify the recruiter who owns this job immediately.
  const note = await Notification.create({
    user: job.postedBy,
    type: 'new_application',
    message: `${req.user.name} applied to your job "${job.title}"`,
    link: `/applicants/${job._id}`,
  });
  emitToUser(job.postedBy, 'notification', note);

  const populated = await application.populate('job');
  res.status(201).json({ success: true, application: populated });
});

// @route GET /api/jobs/:jobId/applicants (recruiter - owner only)
const getApplicantsForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (String(job.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not own this job posting');
  }
  const applicants = await Application.find({ job: job._id })
    .populate('applicant', 'name email skills resume resumeOriginalName profilePic')
    .sort({ createdAt: -1 });
  res.json({ success: true, applicants });
});

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleSaveJob,
  applyToJob,
  getApplicantsForJob,
};
