import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchRecruiterJobs, deleteJob } from '../../redux/slices/recruiterSlice';
import { formatDate, formatSalary } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const ManageJobs = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { jobs, jobsStatus, jobsError, deleteStatus } = useSelector((s) => s.recruiter);

  useEffect(() => {
    dispatch(fetchRecruiterJobs());
  }, [dispatch]);

  const handleDelete = async (job) => {
    const confirmed = window.confirm(`Delete "${job.title}"? This can't be undone.`);
    if (!confirmed) return;
    const result = await dispatch(deleteJob(job._id));
    if (deleteJob.fulfilled.match(result)) {
      toast.success('Job deleted');
    } else {
      toast.error(result.payload || 'Could not delete this job.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Manage Jobs</h1>
        <Link
          to="/post-job"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Post a Job
        </Link>
      </div>

      {jobsStatus === 'loading' && <Spinner label="Loading your jobs…" />}
      {jobsStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{jobsError}</p>}

      {jobsStatus === 'succeeded' && jobs.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          You haven't posted any jobs yet.{' '}
          <Link to="/post-job" className="text-brand-600 hover:underline">
            Post your first job
          </Link>
          .
        </div>
      )}

      {jobs.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Title</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Location</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Type</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Salary</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Applicants</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Deadline</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{job.title}</td>
                  <td className="px-4 py-3 text-gray-600">{job.location}</td>
                  <td className="px-4 py-3 text-gray-600">{job.jobType}</td>
                  <td className="px-4 py-3 text-gray-600">{formatSalary(job.salaryRange)}</td>
                  <td className="px-4 py-3 text-gray-600">{job.applicantCount ?? 0}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(job.deadline)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => navigate(`/applicants/${job._id}`)}
                        className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        View Applicants
                      </button>
                      <button
                        onClick={() => navigate(`/post-job?edit=${job._id}`)}
                        className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(job)}
                        disabled={deleteStatus === 'loading'}
                        className="rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageJobs;
