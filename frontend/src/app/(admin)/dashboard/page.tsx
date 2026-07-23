"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import {
  Users,
  CalendarCheck,
  DollarSign,
  AlertCircle,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Sun,
  Moon,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, chartRes] = await Promise.all([
        api.get('/reports/stats'),
        api.get('/reports/charts'),
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data.monthlyIncome || []);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-8 space-y-8 flex-1 overflow-y-auto">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 shadow-xl shadow-blue-500/10">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-white mb-3">
                <TrendingUp className="w-3.5 h-3.5" /> Private Education Management
              </span>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Welcome back, {user?.name || 'Admin'}! 👋
              </h1>
              <p className="text-blue-100 text-sm mt-1 max-w-xl">
                Here is the real-time operational overview for {user?.schoolName || 'your center'}.
              </p>
            </div>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Total Active Students</span>
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-white">{stats?.totalStudents || 0}</span>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                  <span className="flex items-center gap-1"><Sun className="w-3 h-3 text-amber-400" /> {stats?.afternoonStudents || 0} Afternoon</span>
                  <span className="flex items-center gap-1"><Moon className="w-3 h-3 text-indigo-400" /> {stats?.eveningStudents || 0} Evening</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Today's Attendance</span>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <CalendarCheck className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-emerald-400">{stats?.todayAttendance?.present || 0}</span>
                <p className="text-xs text-slate-400 mt-2">
                  <span className="text-rose-400 font-semibold">{stats?.todayAttendance?.absent || 0}</span> absent today
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Monthly Revenue</span>
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-white">${stats?.monthlyIncome || 0}</span>
                <p className="text-xs text-slate-400 mt-2">
                  Today: <span className="text-emerald-400 font-semibold">${stats?.todayIncome || 0}</span>
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Unpaid Debtors</span>
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400">
                  <AlertCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-rose-400">{stats?.unpaidStudentsCount || 0}</span>
                <p className="text-xs text-slate-400 mt-2">Students pending payment</p>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-white text-base">Monthly Income Revenue</h3>
                  <p className="text-xs text-slate-400">Collection trends for the current year</p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg">
              <h3 className="font-bold text-white text-base mb-1">Attendance Breakdown</h3>
              <p className="text-xs text-slate-400 mb-6">Today's student turnout ratio</p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Present', count: stats?.todayAttendance?.present || 0, fill: '#10b981' },
                      { name: 'Absent', count: stats?.todayAttendance?.absent || 0, fill: '#f43f5e' },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
