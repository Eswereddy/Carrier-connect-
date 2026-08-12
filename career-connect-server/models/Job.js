const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    company: {
      name: { type: String, required: true },
      logo: { type: String, default: '' },
    },
    location: { type: String, required: true },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Remote', 'Internship', 'Contract'],
      default: 'Full-time',
    },
    category: { type: String, default: 'General', index: true },
    skills: [{ type: String }],
    salaryRange: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior', 'Lead'],
      default: 'Mid',
    },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    applicationsCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    // marks jobs pulled in live from the external real-time feed vs posted by a recruiter
    source: { type: String, enum: ['internal', 'external'], default: 'internal' },
    externalId: { type: String, default: null },
    externalUrl: { type: String, default: null },
    deadline: { type: Date, default: null },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', 'company.name': 'text', skills: 'text' });

// Client displays `postedDate` — alias it to createdAt so no client code
// needs to change to read the job's creation date.
jobSchema.virtual('postedDate').get(function () {
  return this.createdAt;
});
// Client displays `applicantCount` — alias it to applicationsCount.
jobSchema.virtual('applicantCount').get(function () {
  return this.applicationsCount;
});
jobSchema.set('toJSON', { virtuals: true });
jobSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Job', jobSchema);
