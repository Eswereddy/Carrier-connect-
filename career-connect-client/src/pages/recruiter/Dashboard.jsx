import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecruiterStats } from '../../redux/slices/recruiterSlice';
import SummaryCard from '../../components/common/SummaryCard';
import Spinner from '../../components/common/Spinner';

const RecruiterDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { stats, statsStatus, statsError } = useSelector((s) => s.recruiter);

  useEffect(() => {
    dispatch(fetchRecruiterStats());
  }, [dispatch]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.
          </p>
        </div>
        <Link
          to="/post-job"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Post a Job
        </Link>
      </div>

      {statsStatus === 'loading' && <Spinner label="Loading stats…" />}
      {statsStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{statsError}</p>}

      {statsStatus === 'succeeded' && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SummaryCard label="Total Jobs Posted" value={stats.totalPosted} icon="📋" />
          <SummaryCard label="Total Applicants" value={stats.totalApplicants} icon="👥" />
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/manage-jobs"
          className="rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
        >
          <h3 className="font-semibold text-gray-900">Manage Jobs</h3>
          <p className="mt-1 text-sm text-gray-500">
            Edit, delete, or view applicants for your posted jobs.
          </p>
        </Link>
        <Link
          to="/post-job"
          className="rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
        >
          <h3 className="font-semibold text-gray-900">Post a New Job</h3>
          <p className="mt-1 text-sm text-gray-500">
            Create a new listing to start receiving applications.
          </p>
        </Link>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
