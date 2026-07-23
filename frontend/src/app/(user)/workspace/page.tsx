"use client";

import React from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import { CalendarCheck, CreditCard, Sparkles, Users } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function UserWorkspacePage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-8 space-y-8 flex-1 overflow-y-auto max-w-5xl">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Staff User Portal
            </span>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Welcome, {user?.name}! 👋
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Select an action below to quickly record daily attendance or collect student fees for {user?.schoolName}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/attendance"
              className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 p-8 rounded-3xl transition group shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 group-hover:scale-110 transition">
                  <CalendarCheck className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Record Daily Attendance</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select afternoon or evening shift sessions, mark students as Present, Absent, or Late, and save records in real time.
                </p>
              </div>
              <div className="mt-8 text-xs font-semibold text-emerald-400 flex items-center gap-1">
                Open Attendance Grid &rarr;
              </div>
            </Link>

            <Link
              href="/payments"
              className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 p-8 rounded-3xl transition group shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-6 group-hover:scale-110 transition">
                  <CreditCard className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Collect Student Payment</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Process monthly fee payments, clear student debt balances, and issue instant printable receipts.
                </p>
              </div>
              <div className="mt-8 text-xs font-semibold text-amber-400 flex items-center gap-1">
                Open Payment Collector &rarr;
              </div>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
