const asyncHandler = require('../middleware/asyncHandler');

// Pulls a real, live dataset of currently-open remote jobs from the public
// Remotive API (https://remotive.com/api/remote-jobs) — no API key required.
// This supplements the internal MongoDB job postings with real postings
// that are actually open right now, refreshed on every call (short cache
// to stay polite to the upstream API).

let cache = { data: null, fetchedAt: 0 };
const CACHE_MS = 5 * 60 * 1000; // 5 minutes

const REMOTIVE_URL = 'https://remotive.com/api/remote-jobs';

const mapRemotiveJob = (j) => ({
  externalId: String(j.id),
  title: j.title,
  company: { name: j.company_name, logo: j.company_logo || '' },
  location: j.candidate_required_location || 'Remote',
  jobType: /part/i.test(j.job_type) ? 'Part-time' : /intern/i.test(j.job_type) ? 'Internship' : 'Remote',
  category: j.category || 'General',
  skills: (j.tags || []).slice(0, 8),
  description: (j.description || '').replace(/<[^>]+>/g, ' ').slice(0, 600),
  salaryRange: { min: null, max: null },
  source: 'external',
  externalUrl: j.url,
  postedAt: j.publication_date,
});

// @route GET /api/external-jobs?search=&category=&limit=
const getLiveJobs = asyncHandler(async (req, res) => {
  const { search = '', category = '', limit = 20 } = req.query;
  const now = Date.now();

  if (!cache.data || now - cache.fetchedAt > CACHE_MS) {
    try {
      const url = new URL(REMOTIVE_URL);
      if (search) url.searchParams.set('search', search);
      if (category) url.searchParams.set('category', category);

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error(`Upstream returned ${response.status}`);
      const json = await response.json();
      cache = { data: (json.jobs || []).map(mapRemotiveJob), fetchedAt: now };
    } catch (err) {
      // Upstream unavailable — serve stale cache if we have one, otherwise empty.
      return res.json({
        success: true,
        jobs: cache.data || [],
        live: false,
        message: 'Live feed temporarily unavailable, showing cached results',
      });
    }
  }

  let jobs = cache.data;
  if (search && jobs) {
    const q = search.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.name.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q))
    );
  }

  res.json({
    success: true,
    jobs: jobs.slice(0, Number(limit)),
    total: jobs.length,
    live: true,
    fetchedAt: cache.fetchedAt,
  });
});

module.exports = { getLiveJobs };
