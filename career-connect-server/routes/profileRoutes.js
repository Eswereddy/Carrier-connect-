const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { resumeUpload, avatarUpload } = require('../middleware/upload');
const { updateProfile, uploadResume, uploadAvatar } = require('../controllers/profileController');

router.put('/update-profile', protect, updateProfile);
router.post('/upload-resume', protect, resumeUpload.single('resume'), uploadResume);
router.post('/upload-avatar', protect, avatarUpload.single('avatar'), uploadAvatar);

module.exports = router;
