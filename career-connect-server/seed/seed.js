require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { generateJobs } = require('./seedData');

const demoUsers = [
  { name: 'Site Admin', email: 'admin@careerconnect.dev', password: 'admin123', role: 'admin' },
  {
    name: 'Priya Sharma',
    email: 'recruiter1@careerconnect.dev',
    password: 'recruiter123',
    role: 'recruiter',
    company: { name: 'Nimbus Cloud Systems', website: 'https://nimbuscloud.example.com' },
  },
  {
    name: 'Daniel Osei',
    email: 'recruiter2@careerconnect.dev',
    password: 'recruiter123',
    role: 'recruiter',
    company: { name: 'Vertex Robotics', website: 'https://vertexrobotics.example.com' },
  },
  {
    name: 'Alex Rivera',
    email: 'jobseeker1@careerconnect.dev',
    password: 'jobseeker123',
    role: 'jobseeker',
    skills: ['React', 'JavaScript', 'CSS'],
  },
  {
    name: 'Jamie Chen',
    email: 'jobseeker2@careerconnect.dev',
    password: 'jobseeker123',
    role: 'jobseeker',
    skills: ['Python', 'SQL', 'Tableau'],
  },
];

const run = async () => {
  await connectDB();

  const destroy = process.argv.includes('--destroy');

  if (destroy) {
    await Promise.all([
      User.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('All collections cleared.');
    process.exit(0);
  }

  await Promise.all([
    User.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const users = await User.create(demoUsers);
  const recruiters = users.filter((u) => u.role === 'recruiter');
  const jobseekers = users.filter((u) => u.role === 'jobseeker');

  const jobDocs = generateJobs(40).map((job, i) => ({
    ...job,
    postedBy: recruiters[i % recruiters.length]._id,
    company: recruiters[i % recruiters.length].company?.name
      ? { name: recruiters[i % recruiters.length].company.name, logo: '' }
      : job.company,
  }));
  const jobs = await Job.insertMany(jobDocs);

  // A handful of sample applications so dashboards aren't empty on first run.
  const sampleApplications = [];
  jobseekers.forEach((seeker, si) => {
    jobs.slice(si * 3, si * 3 + 3).forEach((job, ji) => {
      sampleApplications.push({
        job: job._id,
        applicant: seeker._id,
        status: ['pending', 'reviewed', 'accepted'][ji % 3],
      });
    });
  });
  if (sampleApplications.length) {
    await Application.insertMany(sampleApplications);
  }

  console.log(`Seeded ${users.length} users, ${jobs.length} jobs, ${sampleApplications.length} applications.`);
  console.log('\nDemo logins:');
  demoUsers.forEach((u) => console.log(`  ${u.role.padEnd(10)} ${u.email} / ${u.password}`));

  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
