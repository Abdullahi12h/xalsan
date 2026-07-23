import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { X, Lock, Printer, LogOut, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

import SystemLockScreen from '../components/SystemLockScreen';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [systemSettings, setSystemSettings] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await apiClient.get('/system/status');
        if (data.success) {
          setSystemSettings(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch system status:', err);
      } finally {
        setLoadingStatus(false);
      }
    };
    fetchStatus();
  }, []);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  // If system is locked and logged in user is NOT a manager -> BLOCK ENTIRE DASHBOARD WITH BEAUTIFUL LOCK SCREEN
  if (!loadingStatus && systemSettings?.isSystemLocked && user?.role !== 'manager') {
    return <SystemLockScreen systemSettings={systemSettings} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300">
      <Navbar onMobileToggle={toggleMobileSidebar} />
      
      <div className="flex pt-16">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Mobile Sidebar overlay */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={toggleMobileSidebar}
                className="fixed inset-0 z-40 bg-black md:hidden"
              />
              
              {/* Drawer */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed bottom-0 left-0 top-0 z-50 w-64 bg-white p-4 dark:bg-gray-900 md:hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                    <span className="text-lg font-bold text-[#31B057] dark:text-[#38C65B]">Navigation</span>
                    <button
                      onClick={toggleMobileSidebar}
                      className="rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-4 flex-1 overflow-y-auto">
                    <Sidebar isMobile={true} />
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Content main body */}
        <main className="w-full flex-1 px-4 py-8 md:pl-72 md:pr-8 min-h-[calc(100vh-4rem)]">
          {/* Manager Alert Banner if system is locked */}
          {systemSettings?.isSystemLocked && user?.role === 'manager' && (
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-2">
                    SYSTEM-KU WAA XIRAN YAHAY (LOCKED)
                    <span className="text-[10px] bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100 px-2 py-0.5 rounded-full font-black">
                      MANAGER NOTICE
                    </span>
                  </h4>
                  <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                    Dhammaan adeegyada ardayda iyo admin-ka kale waa la istaajiyay (xirey). Manager kaliya ayaa furi kara.
                  </p>
                </div>
              </div>
              <Link
                to="/admin/system-lock"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-red-700 transition shrink-0"
              >
                <ShieldCheck className="h-4 w-4" /> MAAMUL / FUR SYSTEM-KA
              </Link>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
