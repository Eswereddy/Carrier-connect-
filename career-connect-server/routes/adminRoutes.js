const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAdminStats,
  getAllUsers,
  toggleBlockUser,
  deleteUser,
  getAllJobsAdmin,
  deleteJobAdmin,
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobsAdmin);
router.delete('/jobs/:id', deleteJobAdmin);

module.exports = router;
