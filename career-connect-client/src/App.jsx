import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { loadUser } from './redux/slices/authSlice';

// Public pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Jobs from './pages/public/Jobs';
import JobDetails from './pages/public/JobDetails';
import Unauthorized from './pages/public/Unauthorized';
import NotFound from './pages/public/NotFound';

// Job seeker pages
import JobSeekerDashboard from './pages/jobseeker/Dashboard';
import Profile from './pages/jobseeker/Profile';
import MyApplications from './pages/jobseeker/MyApplications';
import SavedJobs from './pages/jobseeker/SavedJobs';

// Recruiter pages
import RecruiterDashboard from './pages/recruiter/Dashboard';
import PostJob from './pages/recruiter/PostJob';
import ManageJobs from './pages/recruiter/ManageJobs';
import Applicants from './pages/recruiter/Applicants';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import AdminManageJobs from './pages/admin/ManageJobs';

function App() {
  const dispatch = useDispatch();

  // On app load, if a token is stored, verify it and hydrate the user.
  // authSlice starts in "checking" status so ProtectedRoute can show a
  // loading state instead of bouncing straight to /login.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* ---------- Public routes ---------- */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* ---------- Job seeker (protected) ---------- */}
        <Route element={<ProtectedRoute allowedRoles={['jobseeker']} />}>
          <Route path="/dashboard" element={<JobSeekerDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-applications" element={<MyApplications />} />
          <Route path="/saved" element={<SavedJobs />} />
        </Route>

        {/* ---------- Recruiter (protected) ---------- */}
        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
          <Route path="/dashboard/recruiter" element={<RecruiterDashboard />} />
          <Route path="/post-job" element={<PostJob />} />
          <Route path="/manage-jobs" element={<ManageJobs />} />
          <Route path="/applicants/:jobId" element={<Applicants />} />
        </Route>

        {/* ---------- Admin (protected) ---------- */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/jobs" element={<AdminManageJobs />} />
        </Route>

        {/* ---------- Fallback ---------- */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
