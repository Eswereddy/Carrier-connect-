const asyncHandler = require('../middleware/asyncHandler');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @route GET /api/admin/stats
const getAdminStats = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);

  const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = (d) => d.toLocaleString('default', { month: 'short' });

  const [users, jobs, applications, recentApplications, totalJobs, totalUsers, totalApplications] =
    await Promise.all([
      User.find({ createdAt: { $gte: sixMonthsAgo } }).select('createdAt'),
      Job.find({ createdAt: { $gte: sixMonthsAgo } }).select('createdAt'),
      Application.find({ createdAt: { $gte: sixMonthsAgo } }).select('createdAt'),
      Application.find().sort({ createdAt: -1 }).limit(10).populate('job', 'title').populate('applicant', 'name'),
      Job.countDocuments(),
      User.countDocuments(),
      Application.countDocuments(),
    ]);

  // Build the 6 trailing month buckets up front so every month appears
  // even when it has zero activity.
  const months = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo);
    d.setMonth(d.getMonth() + i);
    months.push({ key: monthKey(d), label: monthLabel(d) });
  }

  const countByMonth = (docs) => {
    const buckets = {};
    months.forEach((m) => (buckets[m.key] = 0));
    docs.forEach((doc) => {
      const key = monthKey(new Date(doc.createdAt));
      if (key in buckets) buckets[key] += 1;
    });
    return buckets;
  };

  const userBuckets = countByMonth(users);
  const jobBuckets = countByMonth(jobs);
  const applicationBuckets = countByMonth(applications);

  const userGrowth = months.map((m) => ({ label: m.label, count: userBuckets[m.key] }));
  const jobTrends = months.map((m) => ({
    label: m.label,
    jobs: jobBuckets[m.key],
    applications: applicationBuckets[m.key],
  }));

  const recentActivity = recentApplications.map((a) => ({
    _id: a._id,
    message: `${a.applicant?.name || 'Someone'} applied to "${a.job?.title || 'a job'}"`,
    createdAt: a.createdAt,
  }));

  res.json({
    success: true,
    totalUsers,
    totalJobs,
    totalApplications,
    userGrowth,
    jobTrends,
    recentActivity,
  });
});

// @route GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  const users = await User.find(query).sort({ createdAt: -1 });
  res.json({ success: true, users });
});

// @route PUT /api/admin/users/:id/block
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot block another admin');
  }
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

// @route DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete another admin');
  }
  await user.deleteOne();
  await Job.deleteMany({ postedBy: user._id });
  await Application.deleteMany({ applicant: user._id });
  res.json({ success: true, message: 'User removed' });
});

// @route GET /api/admin/jobs
const getAllJobsAdmin = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { 'company.name': { $regex: search, $options: 'i' } },
    ];
  }
  const jobs = await Job.find(query).populate('postedBy', 'name email').sort({ createdAt: -1 });
  // Client reads the poster as `recruiter` — attach it alongside postedBy.
  const withRecruiter = jobs.map((job) => {
    const obj = job.toObject();
    obj.recruiter = obj.postedBy;
    return obj;
  });
  res.json({ success: true, jobs: withRecruiter });
});

// @route DELETE /api/admin/jobs/:id
const deleteJobAdmin = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  await job.deleteOne();
  await Application.deleteMany({ job: job._id });
  res.json({ success: true, message: 'Job removed' });
});

module.exports = {
  getAdminStats,
  getAllUsers,
  toggleBlockUser,
  deleteUser,
  getAllJobsAdmin,
  deleteJobAdmin,
};
