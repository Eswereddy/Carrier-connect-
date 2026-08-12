import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import JobCard from '../../components/common/JobCard';

const SavedJobs = () => {
  const { user } = useSelector((s) => s.auth);
  const savedJobs = (user?.savedJobs || []).filter((job) => job && typeof job === 'object');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
      <p className="mt-1 text-sm text-gray-500">
        Jobs you've bookmarked to come back to later.
      </p>

      {savedJobs.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          You haven't saved any jobs yet.{' '}
          <Link to="/jobs" className="text-brand-600 hover:underline">
            Browse open roles
          </Link>
          .
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {savedJobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
