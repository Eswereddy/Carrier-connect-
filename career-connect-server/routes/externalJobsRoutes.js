const express = require('express');
const router = express.Router();
const { getLiveJobs } = require('../controllers/externalJobsController');

router.get('/', getLiveJobs);

module.exports = router;
