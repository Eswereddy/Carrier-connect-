const asyncHandler = require('../middleware/asyncHandler');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { emitToUser } = require('../socket');

// @route GET /api/applications/me (jobseeker)
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate('job')
    .sort({ createdAt: -1 });
  res.json({ success: true, applications });
});

// @route PUT /api/applications/:id/status (recruiter - owner of the job only)
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'reviewed', 'accepted', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status value');
  }

  const application = await Application.findById(req.params.id).populate('job');
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  if (String(application.job.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not own the job this application belongs to');
  }

  application.status = status;
  await application.save();

  // Real-time: notify the jobseeker the instant their status changes.
  const note = await Notification.create({
    user: application.applicant,
    type: 'status_update',
    message: `Your application for "${application.job.title}" is now "${status}"`,
    link: '/my-applications',
  });
  emitToUser(application.applicant, 'notification', note);

  res.json({ success: true, application });
});

module.exports = { getMyApplications, updateApplicationStatus };
