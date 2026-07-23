import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  Settings,
  LogOut,
  FolderKanban,
  Users,
  Compass,
  CalendarCheck,
  Award,
  BookOpen,
  CreditCard,
  Lock
} from 'lucide-react';

const Sidebar = ({ isMobile = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isManager = user?.role === 'manager';

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Warbixin Guud', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Ardayda', icon: Users },
    { to: '/admin/faculties', label: 'Macaahidda', icon: FolderKanban },
    { to: '/admin/courses', label: 'Maadooyinka', icon: BookOpen },
    { to: '/admin/results', label: 'Natiijooyinka', icon: Award },
    { to: '/admin/payments', label: 'Lacagaha & Harsaga', icon: CreditCard },
    { to: '/admin/attendance', label: 'Taloogada (Attendance)', icon: CalendarCheck },
    ...(isManager ? [{ to: '/admin/system-lock', label: 'Xirista System-ka (Manager)', icon: Lock }] : []),
    { to: '/admin/reports', label: 'Warbixinno', icon: FileText },
    { to: '/admin/grade-config', label: 'Darajooyinka', icon: GraduationCap },
    { to: '/admin/settings', label: 'Dejinta', icon: Settings },
  ];

  const links = adminLinks;

  const wrapperClass = isMobile
    ? "flex h-full flex-col justify-between pt-4"
    : "fixed bottom-0 left-0 top-16 z-30 hidden w-64 border-r border-green-950 bg-[#004D00] pt-4 shadow-sm md:block transition-colors";

  return (
    <aside className={wrapperClass}>
      <div className="flex h-full flex-col justify-between px-3 pb-6">
        <div className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#31B057] text-white'
                      : 'text-green-100 hover:bg-green-900/60 hover:text-white'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-300 transition-all hover:bg-red-500/20 hover:text-red-200"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span>Ka Bax</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
