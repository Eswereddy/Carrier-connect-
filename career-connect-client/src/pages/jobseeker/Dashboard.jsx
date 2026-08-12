import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyApplications } from '../../redux/slices/applicationsSlice';
import SummaryCard from '../../components/common/SummaryCard';

const PROFILE_FIELDS = ['name', 'email', 'resume', 'profilePic'];

const JobSeekerDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { items: applications, status } = useSelector((s) => s.applications);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  const savedCount = user?.savedJobs?.length || 0;
  const completedFields = PROFILE_FIELDS.filter((field) => Boolean(user?.[field])).length;
  const profileCompletion = Math.round((completedFields / PROFILE_FIELDS.length) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}</h1>
      <p className="mt-1 text-sm text-gray-500">Here's a quick look at your job search.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Applied" value={status === 'loading' ? '…' : applications.length} icon="📄" />
        <SummaryCard label="Saved Jobs" value={savedCount} icon="⭐" accent="text-amber-600" />
        <SummaryCard
          label="Profile Completion"
          value={`${profileCompletion}%`}
          icon="✅"
          accent={profileCompletion === 100 ? 'text-green-600' : 'text-brand-600'}
        />
      </div>

      {profileCompletion < 100 && (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your profile is {profileCompletion}% complete.{' '}
          <Link to="/profile" className="font-medium underline">
            Finish setting it up
          </Link>{' '}
          to improve your chances with recruiters.
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/jobs"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Browse Jobs
        </Link>
        <Link
          to="/my-applications"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          View My Applications
        </Link>
      </div>
    </div>
  );
};

export default JobSeekerDashboard;
