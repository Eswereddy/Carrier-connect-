import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchApplicantsForJob, updateApplicationStatus } from '../../redux/slices/applicationsSlice';
import { formatDate } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const STATUS_OPTIONS = ['pending', 'reviewed', 'accepted', 'rejected'];

const Applicants = () => {
  const { jobId } = useParams();
  const dispatch = useDispatch();
  const { applicants, applicantsStatus, applicantsError, statusUpdateError } = useSelector(
    (s) => s.applications
  );

  useEffect(() => {
    dispatch(fetchApplicantsForJob(jobId));
  }, [dispatch, jobId]);

  const handleStatusChange = async (applicationId, status) => {
    const result = await dispatch(updateApplicationStatus({ applicationId, status }));
    if (updateApplicationStatus.fulfilled.match(result)) {
      toast.success(`Status updated to "${status}"`);
    } else {
      toast.error(result.payload || 'Could not update status.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Applicants</h1>
        <Link to="/manage-jobs" className="text-sm text-brand-600 hover:underline">
          ← Back to Manage Jobs
        </Link>
      </div>

      {applicantsStatus === 'loading' && <Spinner label="Loading applicants…" />}
      {applicantsStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{applicantsError}</p>}
      {statusUpdateError && <p className="mt-4 text-sm text-red-600">{statusUpdateError}</p>}

      {applicantsStatus === 'succeeded' && applicants.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          No applicants for this job yet.
        </div>
      )}

      {applicants.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Resume</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Applied On</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applicants.map((a) => (
                <tr key={a._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.applicant?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{a.applicant?.email || '—'}</td>
                  <td className="px-4 py-3">
                    {a.applicant?.resume ? (
                      <a
                        href={`${API_ORIGIN}${a.applicant.resume}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 hover:underline"
                      >
                        Download
                      </a>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(a.appliedDate)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => handleStatusChange(a._id, e.target.value)}
                      className="rounded-md border border-gray-300 px-2 py-1.5 text-xs font-medium capitalize focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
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

export default Applicants;
