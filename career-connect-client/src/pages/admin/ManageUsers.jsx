import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchAllUsers, toggleBlockUser, deleteUser } from '../../redux/slices/adminSlice';
import { formatDate } from '../../utils/format';
import Spinner from '../../components/common/Spinner';

const ROLES = ['All Roles', 'jobseeker', 'recruiter', 'admin'];

const ManageUsers = () => {
  const dispatch = useDispatch();
  const { users, usersStatus, usersError, userActionStatus } = useSelector((s) => s.admin);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All Roles');

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const filtered = users.filter((u) => {
    const matchesRole = role === 'All Roles' || u.role === role;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const handleBlock = async (user) => {
    const verb = user.isBlocked ? 'unblock' : 'block';
    if (!window.confirm(`Are you sure you want to ${verb} ${user.name}?`)) return;
    const result = await dispatch(toggleBlockUser(user._id));
    if (toggleBlockUser.fulfilled.match(result)) {
      toast.success(`${user.name} ${verb}ed`);
    } else {
      toast.error(result.payload || `Could not ${verb} this user.`);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Permanently delete ${user.name}? This can't be undone.`)) return;
    const result = await dispatch(deleteUser(user._id));
    if (deleteUser.fulfilled.match(result)) {
      toast.success(`${user.name} deleted`);
    } else {
      toast.error(result.payload || 'Could not delete this user.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:max-w-xs"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-brand-500 sm:w-48"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {usersStatus === 'loading' && <Spinner label="Loading users…" />}
      {usersStatus === 'failed' && <p className="mt-6 text-sm text-red-600">{usersError}</p>}

      {usersStatus === 'succeeded' && filtered.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
          No users match your search.
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Role</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Joined</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-gray-600">{u.role}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                        u.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleBlock(u)}
                        disabled={userActionStatus === 'loading'}
                        className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        className="rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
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

export default ManageUsers;
