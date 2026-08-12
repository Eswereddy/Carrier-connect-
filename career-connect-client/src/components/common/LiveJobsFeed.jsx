import { useEffect, useState } from 'react';
import api from '../../utils/axios';
import { formatDate } from '../../utils/format';

// Pulls real, currently-open remote listings from the backend's live feed
// (which itself is sourced from a public jobs API) — this is genuinely
// live data, not seeded/mock content, refreshed periodically in the background.
const LiveJobsFeed = () => {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState('loading');
  const [fetchedAt, setFetchedAt] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get('/external-jobs', { params: { limit: 6 } });
      setJobs(data.jobs || []);
      setFetchedAt(data.fetchedAt || Date.now());
      setStatus('succeeded');
    } catch {
      setStatus('failed');
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5 * 60 * 1000); // refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  if (status === 'failed') return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            Live Openings Right Now
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Real, currently-open remote roles pulled live from across the web.
          </p>
        </div>
        {fetchedAt && (
          <span className="text-xs text-gray-400">Updated {formatDate(fetchedAt)}</span>
        )}
      </div>

      {status === 'loading' ? (
        <p className="mt-6 text-sm text-gray-400">Fetching live listings…</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <a
              key={job.externalId}
              href={job.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <p className="mt-0.5 text-sm text-gray-600">{job.company?.name}</p>
                </div>
                <span className="whitespace-nowrap rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                  Live
                </span>
              </div>
              <p className="mt-3 text-sm text-gray-500">📍 {job.location}</p>
              {job.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.skills.slice(0, 4).map((skill) => (
                    <span key={skill} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export default LiveJobsFeed;
