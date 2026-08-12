import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { updateProfile, uploadResume } from '../../redux/slices/authSlice';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const Profile = () => {
  const dispatch = useDispatch();
  const { user, profileStatus, profileError } = useSelector((s) => s.auth);
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setSavedMessage('');
    const result = await dispatch(updateProfile({ name }));
    if (updateProfile.fulfilled.match(result)) {
      setSavedMessage('Profile updated.');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Profile updated');
    } else {
      toast.error(result.payload || 'Could not update your profile.');
    }
  };

  const handleResumeUpload = async () => {
    if (!selectedFile) return;
    const result = await dispatch(uploadResume(selectedFile));
    if (uploadResume.fulfilled.match(result)) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Resume uploaded');
    } else {
      toast.error(result.payload || 'Could not upload your resume.');
    }
  };

  const passwordMismatch = newPassword && confirmPassword && newPassword !== confirmPassword;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>

      <form
        onSubmit={handleSaveDetails}
        className="mt-6 space-y-5 rounded-lg border border-gray-200 bg-white p-6"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">Full name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Confirm password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        {passwordMismatch && <p className="text-xs text-red-600">Passwords don't match.</p>}
        <p className="text-xs text-gray-400">
          Password changes aren't available yet — the API doesn't currently expose a
          change-password endpoint. Saving here will only update your name.
        </p>

        {profileError && <p className="text-sm text-red-600">{profileError}</p>}
        {savedMessage && <p className="text-sm text-green-600">{savedMessage}</p>}

        <button
          type="submit"
          disabled={profileStatus === 'loading'}
          className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {profileStatus === 'loading' ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Resume</h2>

        {user?.resume ? (
          <a
            href={`${API_ORIGIN}${user.resume}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-brand-600 hover:underline"
          >
            View current resume →
          </a>
        ) : (
          <p className="mt-2 text-sm text-gray-500">You haven't uploaded a resume yet.</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            className="text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
          />
          <button
            onClick={handleResumeUpload}
            disabled={!selectedFile || profileStatus === 'loading'}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {profileStatus === 'loading' ? 'Uploading…' : 'Upload Resume'}
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-400">Accepted formats: PDF, DOC, DOCX. Max 5MB.</p>
      </div>
    </div>
  );
};

export default Profile;
