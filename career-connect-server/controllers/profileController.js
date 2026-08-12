const asyncHandler = require('../middleware/asyncHandler');
const User = require('../models/User');

// @route PUT /api/profile/update-profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, skills, company } = req.body;

  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (skills) user.skills = Array.isArray(skills) ? skills : String(skills).split(',').map((s) => s.trim());
  if (company && user.role === 'recruiter') {
    user.company = { ...user.company.toObject(), ...company };
  }

  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

// @route POST /api/profile/upload-resume
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }
  const user = await User.findById(req.user._id);
  user.resume = `/uploads/resumes/${req.file.filename}`;
  user.resumeOriginalName = req.file.originalname;
  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

// @route POST /api/profile/upload-avatar
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }
  const user = await User.findById(req.user._id);
  user.profilePic = `/uploads/avatars/${req.file.filename}`;
  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

module.exports = { updateProfile, uploadResume, uploadAvatar };
