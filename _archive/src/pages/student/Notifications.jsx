import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Bell, Info, Award, ShieldAlert, BookOpen } from 'lucide-react';

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotif = async () => {
    try {
      const { data } = await apiClient.get('/student/notifications');
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (err) {
      console.error('Failed to load notifications page:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotif();
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'Result':
        return <Award className="h-6 w-6 text-[#31B057]" />;
      case 'Security':
        return <ShieldAlert className="h-6 w-6 text-red-500" />;
      case 'Transcript':
        return <BookOpen className="h-6 w-6 text-[#31B057]" />;
      default:
        return <Info className="h-6 w-6 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-20 w-full animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-20 w-full animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
        <p className="text-xs text-gray-400 mt-1">Inbox updates, grades alerts, and security statements.</p>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="rounded-xl border border-gray-150 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <Bell className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p className="text-sm font-semibold text-gray-500">Inbox is empty</p>
            <p className="text-xs text-gray-400 mt-1">We'll alert you here when new results are published.</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              className={`flex items-start gap-4 rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 transition ${
                !notif.isRead ? 'ring-1 ring-[#31B057]/25' : ''
              }`}
            >
              <div className="rounded-lg bg-gray-50 p-2.5 dark:bg-gray-950 shrink-0">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-4">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">{notif.title}</h4>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {new Date(notif.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentNotifications;
