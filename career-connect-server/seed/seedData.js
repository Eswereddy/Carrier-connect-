// A realistic, varied dataset used to seed the database so the app has
// real content to browse/search/filter from day one (on top of the live
// external feed, which supplies genuinely real-time postings).

const companies = [
  { name: 'Nimbus Cloud Systems', logo: '' },
  { name: 'Bluepeak Analytics', logo: '' },
  { name: 'Vertex Robotics', logo: '' },
  { name: 'Lumen Health Tech', logo: '' },
  { name: 'Northwind Logistics', logo: '' },
  { name: 'Coral Reef Studios', logo: '' },
  { name: 'Ironclad Security', logo: '' },
  { name: 'Fern & Fable Media', logo: '' },
  { name: 'Quantex Financial', logo: '' },
  { name: 'Harborlight Retail', logo: '' },
  { name: 'Solstice Renewables', logo: '' },
  { name: 'Pixelforge Games', logo: '' },
];

const locations = [
  'Remote',
  'New York, NY',
  'San Francisco, CA',
  'Austin, TX',
  'Seattle, WA',
  'London, UK',
  'Bengaluru, India',
  'Toronto, Canada',
  'Berlin, Germany',
  'Chicago, IL',
];

const jobTemplates = [
  {
    title: 'Frontend Engineer (React)',
    category: 'Engineering',
    skills: ['React', 'JavaScript', 'CSS', 'REST APIs'],
    salary: [85000, 130000],
    exp: 'Mid',
    desc: 'Build and maintain customer-facing web applications using React, collaborate closely with design and backend teams, and help shape our component library.',
  },
  {
    title: 'Backend Engineer (Node.js)',
    category: 'Engineering',
    skills: ['Node.js', 'Express', 'MongoDB', 'System Design'],
    salary: [95000, 140000],
    exp: 'Mid',
    desc: 'Design and own backend services powering our core product, including API design, database schema work, and performance tuning.',
  },
  {
    title: 'Full Stack Developer',
    category: 'Engineering',
    skills: ['React', 'Node.js', 'SQL', 'Docker'],
    salary: [90000, 135000],
    exp: 'Mid',
    desc: 'Work across the stack shipping features end-to-end, from database schema through UI, in a small cross-functional team.',
  },
  {
    title: 'DevOps Engineer',
    category: 'Engineering',
    skills: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD'],
    salary: [110000, 160000],
    exp: 'Senior',
    desc: 'Own our cloud infrastructure and deployment pipelines, improve reliability, and mentor engineers on production best practices.',
  },
  {
    title: 'Data Analyst',
    category: 'Data',
    skills: ['SQL', 'Python', 'Tableau', 'Excel'],
    salary: [70000, 100000],
    exp: 'Entry',
    desc: 'Turn raw data into actionable insight for product and marketing teams through dashboards, ad hoc analysis, and reporting.',
  },
  {
    title: 'Machine Learning Engineer',
    category: 'Data',
    skills: ['Python', 'PyTorch', 'ML Ops', 'Statistics'],
    salary: [125000, 175000],
    exp: 'Senior',
    desc: 'Design, train, and deploy production ML models, working closely with data engineering to build robust pipelines.',
  },
  {
    title: 'Product Manager',
    category: 'Product',
    skills: ['Roadmapping', 'Agile', 'User Research', 'Analytics'],
    salary: [100000, 150000],
    exp: 'Mid',
    desc: 'Own the roadmap for a core product area, working with engineering and design to ship features that move key metrics.',
  },
  {
    title: 'UI/UX Designer',
    category: 'Design',
    skills: ['Figma', 'Prototyping', 'User Research', 'Design Systems'],
    salary: [75000, 115000],
    exp: 'Mid',
    desc: 'Design intuitive, accessible interfaces and contribute to our shared design system across web and mobile.',
  },
  {
    title: 'QA Automation Engineer',
    category: 'Engineering',
    skills: ['Selenium', 'Cypress', 'JavaScript', 'CI/CD'],
    salary: [80000, 115000],
    exp: 'Mid',
    desc: 'Build and maintain automated test suites, integrate them into CI/CD, and partner with engineers to raise quality bar.',
  },
  {
    title: 'Digital Marketing Specialist',
    category: 'Marketing',
    skills: ['SEO', 'Google Ads', 'Content Strategy', 'Analytics'],
    salary: [55000, 85000],
    exp: 'Entry',
    desc: 'Plan and execute campaigns across paid and organic channels, and report on performance against growth targets.',
  },
  {
    title: 'Customer Success Manager',
    category: 'Customer Success',
    skills: ['Communication', 'CRM', 'Onboarding', 'Account Management'],
    salary: [60000, 90000],
    exp: 'Mid',
    desc: 'Be the primary point of contact for key accounts, driving onboarding, adoption, and renewal.',
  },
  {
    title: 'Software Engineering Intern',
    category: 'Engineering',
    skills: ['JavaScript', 'Git', 'Problem Solving'],
    salary: [25000, 40000],
    exp: 'Entry',
    desc: 'A hands-on summer internship building real features alongside a mentor, with a fast-paced learning curve.',
  },
  {
    title: 'Cybersecurity Analyst',
    category: 'Security',
    skills: ['SIEM', 'Network Security', 'Incident Response'],
    salary: [90000, 130000],
    exp: 'Mid',
    desc: 'Monitor, investigate, and respond to security incidents, and help harden our infrastructure against emerging threats.',
  },
  {
    title: 'Mobile Developer (React Native)',
    category: 'Engineering',
    skills: ['React Native', 'iOS', 'Android', 'JavaScript'],
    salary: [90000, 135000],
    exp: 'Mid',
    desc: 'Build and ship features for our cross-platform mobile app used by millions of users.',
  },
  {
    title: 'Business Analyst',
    category: 'Business',
    skills: ['SQL', 'Requirements Gathering', 'Process Mapping'],
    salary: [65000, 95000],
    exp: 'Entry',
    desc: 'Bridge business needs and technical delivery by gathering requirements and modeling processes for cross-team projects.',
  },
  {
    title: 'Technical Writer',
    category: 'Content',
    skills: ['Documentation', 'Markdown', 'API Docs'],
    salary: [65000, 95000],
    exp: 'Mid',
    desc: 'Write and maintain clear developer-facing documentation, API references, and internal knowledge base articles.',
  },
];

const jobTypes = ['Full-time', 'Full-time', 'Full-time', 'Remote', 'Part-time', 'Contract', 'Internship'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Generates `count` job docs (missing postedBy — the seed script assigns
// recruiters after users are created).
const generateJobs = (count = 40) => {
  const jobs = [];
  for (let i = 0; i < count; i++) {
    const template = jobTemplates[i % jobTemplates.length];
    const company = pick(companies);
    const location = template.jobType === 'Remote' ? 'Remote' : pick(locations);
    const jobType = template.title.includes('Intern') ? 'Internship' : pick(jobTypes);

    jobs.push({
      title: template.title,
      description: template.desc,
      company,
      location,
      jobType,
      category: template.category,
      skills: template.skills,
      salaryRange: { min: template.salary[0], max: template.salary[1] },
      experienceLevel: template.exp,
      source: 'internal',
      isActive: true,
    });
  }
  return jobs;
};

module.exports = { companies, locations, jobTemplates, generateJobs };
