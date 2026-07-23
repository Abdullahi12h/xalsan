import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Moon, Sun, Bell, Menu, User as UserIcon } from 'lucide-react';
import apiClient from '../api/client';
import { Link } from 'react-router-dom';

const roleTranslations = {
  student: 'Arday',
  admin: 'Maamule',
};

const Navbar = ({ onMobileToggle }) => {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark'
  );
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    if (user && user.role === 'student') {
      const fetchNotif = async () => {
        try {
          const { data } = await apiClient.get('/student/notifications');
          if (data.success) setNotifications(data.data);
        } catch (err) {}
      };
      fetchNotif();
      const interval = setInterval(fetchNotif, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    if (notifications.some(n => !n.isRead)) {
      try {
        await apiClient.put('/student/notifications/read');
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      } catch (err) {}
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-gray-800 bg-[#02000B] px-4 transition-colors">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileToggle}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Zaid Bin Thabit Institute"
            className="h-12 w-auto object-contain"
          />
          <span className="hidden text-lg font-bold tracking-tight text-white md:block" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Zaid Bin Thabit Institute
          </span>
          <span className="text-lg font-bold tracking-tight text-white md:hidden" style={{ fontFamily: 'Outfit, sans-serif' }}>
            ZBTI
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="rounded-lg p-2.5 text-gray-400 hover:bg-gray-800 hover:text-white transition"
          aria-label="Wareegso Mawduuca"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {user?.role === 'student' && (
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) markAllRead();
              }}
              className="relative rounded-lg p-2.5 text-gray-400 hover:bg-gray-800 hover:text-white transition"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500"></span>
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-700 bg-[#02000B] py-2 shadow-2xl">
                <div className="px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                  <h4 className="font-semibold text-sm text-white">Ogeysiisyo</h4>
                  {unreadCount > 0 && <span className="text-xs bg-[#31B057] text-white px-2 py-0.5 rounded-full font-medium">{unreadCount} Cusub</span>}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-500">Ogeysiis ma jiro wali.</div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        className={`px-4 py-3 border-b border-gray-800/50 last:border-0 hover:bg-gray-900/50 transition-colors ${
                          !notif.isRead ? 'bg-[#31B057]/5' : ''
                        }`}
                      >
                        <p className="text-xs font-semibold text-white">{notif.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{notif.message}</p>
                        <p className="text-[10px] text-gray-500 mt-1.5">{new Date(notif.createdAt).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-3 border-l border-gray-700 pl-3">
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-white">
              {user?.profile?.fullName || 'Akoonka Isticmaalaha'}
            </p>
            <p className="text-xs text-gray-400 capitalize">{roleTranslations[user?.role] || user?.role}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#31B057] text-white">
            <UserIcon className="h-5 w-5" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
