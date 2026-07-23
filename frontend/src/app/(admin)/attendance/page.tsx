"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  CalendarCheck,
  Sun,
  Moon,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  CheckCheck,
} from 'lucide-react';

export default function AttendancePage() {
  const [shift, setShift] = useState<'AFTERNOON' | 'EVENING'>('AFTERNOON');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<{ [key: string]: 'PRESENT' | 'ABSENT' | 'LATE' }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudentsAndAttendance();
  }, [shift, date]);

  const fetchStudentsAndAttendance = async () => {
    setLoading(true);
    try {
      // 1. Fetch students for shift
      const studentsRes = await api.get('/students', { params: { shift } });
      const currentStudents = studentsRes.data;
      setStudents(currentStudents);

      // 2. Fetch existing session attendance
      const attendanceRes = await api.get('/attendance', { params: { shift, date } });
      const session = attendanceRes.data;

      const initialMap: { [key: string]: 'PRESENT' | 'ABSENT' | 'LATE' } = {};
      currentStudents.forEach((st: any) => {
        initialMap[st.id] = 'PRESENT'; // default Present
      });

      if (session && session.records) {
        session.records.forEach((rec: any) => {
          initialMap[rec.studentId] = rec.status;
        });
      }

      setAttendanceMap(initialMap);
    } catch (error) {
      toast.error('Failed to load attendance session');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAllPresent = () => {
    const updated: any = {};
    students.forEach((st) => (updated[st.id] = 'PRESENT'));
    setAttendanceMap(updated);
    toast.success('Marked all students as Present');
  };

  const handleSaveAttendance = async () => {
    try {
      const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
      }));

      await api.post('/attendance', {
        shift,
        date,
        records,
      });

      toast.success('Daily attendance saved successfully!');
    } catch (error: any) {
      toast.error('Failed to save attendance records');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Action Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <CalendarCheck className="w-6 h-6 text-emerald-500" /> Daily Attendance Session
              </h1>
              <p className="text-xs text-slate-400 mt-1">Record and verify daily student attendance</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleMarkAllPresent}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl flex items-center gap-1.5 transition"
              >
                <CheckCheck className="w-4 h-4 text-emerald-400" /> Mark All Present
              </button>
              <button
                onClick={handleSaveAttendance}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition"
              >
                <Save className="w-4 h-4" /> Save Attendance Session
              </button>
            </div>
          </div>

          {/* Session Filters Bar */}
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Shift:</span>
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setShift('AFTERNOON')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                    shift === 'AFTERNOON' ? 'bg-amber-600 text-white' : 'text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Afternoon Shift
                </button>
                <button
                  onClick={() => setShift('EVENING')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                    shift === 'EVENING' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Evening Shift
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Session Date:</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Attendance Grid */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Student ID</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {students.map((student) => {
                  const status = attendanceMap[student.id] || 'PRESENT';
                  return (
                    <tr key={student.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono text-emerald-400 font-semibold">{student.studentId}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleStatusChange(student.id, 'PRESENT')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                              status === 'PRESENT'
                                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Present
                          </button>

                          <button
                            onClick={() => handleStatusChange(student.id, 'ABSENT')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                              status === 'ABSENT'
                                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Absent
                          </button>

                          <button
                            onClick={() => handleStatusChange(student.id, 'LATE')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                              status === 'LATE'
                                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" /> Late
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
