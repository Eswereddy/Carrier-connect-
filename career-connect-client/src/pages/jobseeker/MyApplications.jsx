import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyApplications } from '../../redux/slices/applicationsSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatSalary } from '../../utils/format';

const MyApplications = () => {
  const dispatch = useDispatch();
  const { items: applications, status, error } = useSelector((s) => s.applications);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>

      {status === 'loading' && <p className="mt-4 text-sm text-gray-500">Loading…</p>}
      {status === 'failed' && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {status === 'succeeded' && applications.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          You haven't applied to any jobs yet.{' '}
          <Link to="/jobs" className="text-brand-600 hover:underline">
            Browse open roles
          </Link>
          .
        </div>
      )}

      {applications.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Job Title</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Company</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Location</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Salary</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Applied On</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.map((app) => (
                <tr key={app._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {app.job?._id ? (
                      <Link to={`/jobs/${app.job._id}`} className="hover:text-brand-600">
                        {app.job.title}
                      </Link>
                    ) : (
                      app.job?.title || 'Job no longer available'
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{app.job?.company?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{app.job?.location || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{formatSalary(app.job?.salaryRange)}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(app.appliedDate)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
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

export default MyApplications;
