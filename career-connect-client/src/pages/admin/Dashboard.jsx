import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { fetchAdminStats } from '../../redux/slices/adminSlice';
import { formatDate } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { stats, statsStatus, statsError } = useSelector((s) => s.admin);
  const { userGrowth, jobTrends, recentActivity } = stats;

  useEffect(() => {
    dispatch(fetchAdminStats());
  }, [dispatch]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      {statsStatus === 'loading' && <Spinner label="Loading dashboard…" />}
      {statsStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{statsError}</p>}

      {statsStatus === 'succeeded' && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-gray-700">User Growth</h2>
              <div className="mt-4 h-64">
                {userGrowth.length === 0 ? (
                  <p className="text-sm text-gray-400">No data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={userGrowth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" name="New Users" stroke="#173fcc" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-gray-700">Jobs vs Applications</h2>
              <div className="mt-4 h-64">
                {jobTrends.length === 0 ? (
                  <p className="text-sm text-gray-400">No data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={jobTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="jobs" name="Jobs Posted" fill="#4d7fff" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="applications" name="Applications" fill="#0f2578" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-gray-700">Recent Activity</h2>
            {recentActivity.length === 0 ? (
              <p className="mt-3 text-sm text-gray-400">Nothing to show yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-gray-100">
                {recentActivity.map((item) => (
                  <li key={item._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-gray-700">{item.message}</span>
                    <span className="whitespace-nowrap text-xs text-gray-400">{formatDate(item.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
