import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import NotificationBell from '../common/NotificationBell';

const linkClasses = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-brand-600' : 'text-gray-600 hover:text-brand-600'
  }`;

const roleLinks = {
  jobseeker: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/my-applications', label: 'My Applications' },
    { to: '/saved', label: 'Saved Jobs' },
    { to: '/profile', label: 'Profile' },
  ],
  recruiter: [
    { to: '/dashboard/recruiter', label: 'Dashboard' },
    { to: '/post-job', label: 'Post a Job' },
    { to: '/manage-jobs', label: 'Manage Jobs' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/jobs', label: 'Jobs' },
  ],
};

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setMenuOpen(false);
    navigate('/login');
  };

  const links = isAuthenticated && user ? roleLinks[user.role] || [] : [];

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-brand-600">
          Career Connect
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-6 md:flex">
          <NavLink to="/jobs" className={linkClasses}>
            Browse Jobs
          </NavLink>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClasses}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <NotificationBell />
              <span className="text-sm text-gray-500">Hi, {user.name?.split(' ')[0]}</span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-gray-600 hover:text-brand-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="inline-flex items-center justify-center rounded-md p-2 text-gray-600 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <span className="text-xl">{menuOpen ? '\u2715' : '\u2630'}</span>
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/jobs" className={linkClasses} onClick={() => setMenuOpen(false)}>
              Browse Jobs
            </NavLink>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={linkClasses}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <hr className="border-gray-200" />
            {isAuthenticated && user ? (
              <button
                onClick={handleLogout}
                className="text-left text-sm font-medium text-gray-700"
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className={linkClasses} onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className={linkClasses} onClick={() => setMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
