import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchJobById, clearCurrentJob } from '../../redux/slices/jobsSlice';
import { toggleSaveJob } from '../../redux/slices/authSlice';
import { applyToJob, fetchMyApplications } from '../../redux/slices/applicationsSlice';
import { formatSalary, formatDate } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const JobDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { current: job, currentStatus, currentError } = useSelector((s) => s.jobs);
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const { items: applications, applyStatus, applyError } = useSelector((s) => s.applications);

  useEffect(() => {
    dispatch(fetchJobById(id));
    if (isAuthenticated && user?.role === 'jobseeker') {
      dispatch(fetchMyApplications());
    }
    return () => dispatch(clearCurrentJob());
  }, [dispatch, id, isAuthenticated, user?.role]);

  const isSaved = user?.savedJobs?.some((jobId) => jobId === id || jobId?._id === id) || false;
  const alreadyApplied = applications.some((app) => (app.job?._id || app.job) === id);
  const hasResume = Boolean(user?.resume);

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    const result = await dispatch(applyToJob(id));
    if (applyToJob.fulfilled.match(result)) {
      toast.success('Application submitted!');
    } else {
      toast.error(result.payload || 'Could not submit your application.');
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    const wasSaved = isSaved;
    const result = await dispatch(toggleSaveJob(id));
    if (toggleSaveJob.fulfilled.match(result)) {
      toast.success(wasSaved ? 'Removed from saved jobs' : 'Saved job');
    } else {
      toast.error(result.payload || 'Could not update saved jobs.');
    }
  };

  if (currentStatus === 'loading') {
    return <Spinner label="Loading job…" />;
  }

  if (currentStatus === 'failed') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-600">{currentError || 'Job not found.'}</p>
        <Link to="/jobs" className="mt-4 inline-block text-brand-600 hover:underline">
          Back to job listings
        </Link>
      </div>
    );
  }

  if (!job) return null;

  const canJobseekerAct = !isAuthenticated || user?.role === 'jobseeker';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
            <p className="mt-1 text-gray-600">
              {job.companyProfile?.companyName || job.company?.name}
            </p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
            {job.jobType}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
          <span>📍 {job.location}</span>
          <span>💰 {formatSalary(job.salaryRange)}</span>
          <span>🗓 Posted {formatDate(job.postedDate)}</span>
          <span>⏰ Apply by {formatDate(job.deadline)}</span>
        </div>

        {job.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.map((skill) => (
              <span key={skill} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                {skill}
              </span>
            ))}
          </div>
        )}

        {canJobseekerAct && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={handleApply}
              disabled={alreadyApplied || applyStatus === 'loading' || (isAuthenticated && !hasResume)}
              className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {alreadyApplied
                ? 'Applied ✓'
                : applyStatus === 'loading'
                ? 'Applying…'
                : 'Apply Now'}
            </button>
            <button
              onClick={handleToggleSave}
              className={`rounded-md border px-5 py-2.5 text-sm font-semibold ${
                isSaved
                  ? 'border-brand-600 text-brand-600 hover:bg-brand-50'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {isSaved ? '★ Saved' : '☆ Save Job'}
            </button>
          </div>
        )}

        {isAuthenticated && user?.role === 'jobseeker' && !hasResume && (
          <p className="mt-3 text-sm text-amber-700">
            Upload a resume on your{' '}
            <Link to="/profile" className="underline">
              profile
            </Link>{' '}
            before applying.
          </p>
        )}
        {applyError && <p className="mt-3 text-sm text-red-600">{applyError}</p>}

        <hr className="my-6 border-gray-200" />

        <h2 className="text-lg font-semibold text-gray-900">Job Description</h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
          {job.description}
        </p>

        {job.companyProfile && (
          <>
            <hr className="my-6 border-gray-200" />
            <h2 className="text-lg font-semibold text-gray-900">About the Company</h2>
            <p className="mt-1 text-sm font-medium text-gray-800">
              {job.companyProfile.companyName}
            </p>
            {job.companyProfile.description && (
              <p className="mt-2 text-sm text-gray-600">{job.companyProfile.description}</p>
            )}
            {job.companyProfile.website && (
              <a
                href={job.companyProfile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-brand-600 hover:underline"
              >
                {job.companyProfile.website}
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
