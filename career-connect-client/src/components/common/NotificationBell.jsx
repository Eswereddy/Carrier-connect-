import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  fetchNotifications,
  markAllNotificationsRead,
  notificationReceived,
} from '../../redux/slices/notificationsSlice';
import { getSocket, disconnectSocket } from '../../utils/socket';
import { formatDate } from '../../utils/format';

const NotificationBell = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const { items, unreadCount } = useSelector((s) => s.notifications);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  // Open a live socket connection while logged in, and tear it down on logout.
  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return;
    }

    dispatch(fetchNotifications());

    const socket = getSocket();
    socket.connect();

    const handleNotification = (note) => {
      dispatch(notificationReceived(note));
      toast(note.message, { icon: '🔔' });
    };
    socket.on('notification', handleNotification);

    return () => {
      socket.off('notification', handleNotification);
    };
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated) return null;

  const handleToggle = () => {
    setOpen((o) => !o);
    if (!open && unreadCount > 0) dispatch(markAllNotificationsRead());
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={handleToggle}
        aria-label="Notifications"
        className="relative rounded-md p-2 text-gray-600 hover:bg-gray-50"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 px-4 py-2 text-sm font-semibold text-gray-900">
            Notifications
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-gray-400">
                Nothing here yet — real-time updates will show up as they happen.
              </p>
            ) : (
              items.map((n) => (
                <Link
                  key={n._id}
                  to={n.link || '#'}
                  onClick={() => setOpen(false)}
                  className="block border-b border-gray-50 px-4 py-3 text-sm hover:bg-gray-50"
                >
                  <p className="text-gray-800">{n.message}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{formatDate(n.createdAt)}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
