import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchAllJobsAdmin, deleteJobAdmin } from '../../redux/slices/adminSlice';
import { formatDate, formatSalary } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const AdminManageJobs = () => {
  const dispatch = useDispatch();
  const { jobs, jobsStatus, jobsError } = useSelector((s) => s.admin);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchAllJobsAdmin());
  }, [dispatch]);

  const filtered = jobs.filter((job) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      job.title?.toLowerCase().includes(q) ||
      job.company?.name?.toLowerCase().includes(q) ||
      job.location?.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (job) => {
    if (!window.confirm(`Remove "${job.title}"? This will delete the listing for all users.`)) return;
    const result = await dispatch(deleteJobAdmin(job._id));
    if (deleteJobAdmin.fulfilled.match(result)) {
      toast.success('Job removed');
    } else {
      toast.error(result.payload || 'Could not remove this job.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Manage Jobs</h1>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by title, company, or location…"
        className="mt-6 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:max-w-sm"
      />

      {jobsStatus === 'loading' && <Spinner label="Loading jobs…" />}
      {jobsStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{jobsError}</p>}

      {jobsStatus === 'succeeded' && filtered.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          No jobs match your search.
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Title</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Company</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Recruiter</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Location</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Salary</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Posted</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((job) => (
                <tr key={job._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Link to={`/jobs/${job._id}`} className="hover:text-brand-600">
                      {job.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{job.company?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{job.recruiter?.name || job.recruiter?.email || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{job.location}</td>
                  <td className="px-4 py-3 text-gray-600">{formatSalary(job.salaryRange)}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(job.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(job)}
                      className="rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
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

export default AdminManageJobs;
