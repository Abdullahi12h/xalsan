"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CreditCard,
  BarChart3,
  Settings,
  ShieldCheck,
  LogOut,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isUser = user?.role === 'USER';

  const adminNav = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Students', href: '/students', icon: Users },
    { name: 'Attendance', href: '/attendance', icon: CalendarCheck },
    { name: 'Payments & Debts', href: '/payments', icon: CreditCard },
    { name: 'Reports & Analytics', href: '/reports', icon: BarChart3 },
    { name: 'School Settings', href: '/settings', icon: Settings },
  ];

  const superAdminNav = [
    { name: 'Super Admin Dashboard', href: '/super-admin/dashboard', icon: ShieldCheck },
  ];

  const userNav = [
    { name: 'Staff Workspace', href: '/workspace', icon: Sparkles },
    { name: 'Take Attendance', href: '/attendance', icon: CalendarCheck },
    { name: 'Collect Payment', href: '/payments', icon: CreditCard },
  ];

  const navItems = isSuperAdmin ? superAdminNav : isUser ? userNav : adminNav;

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 z-30">
      <div>
        {/* Brand */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-white tracking-tight">EduCloud</span>
            <span className="block text-[10px] text-blue-400 font-mono uppercase">
              {isSuperAdmin ? 'Platform Admin' : user?.schoolName || 'Education Center'}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer User Info & Logout */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-xl">
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700/50 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
