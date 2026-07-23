"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  QrCode,
  FileText,
  Trash2,
  Edit,
  X,
  CheckCircle,
  Sun,
  Moon,
} from 'lucide-react';
import QRCode from 'qrcode';

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState('');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [qrModalStudent, setQrModalStudent] = useState<any | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    phone: '',
    parentPhone: '',
    gender: 'MALE',
    shift: 'AFTERNOON',
    classGrade: 'Grade 10',
    monthlyFee: '30.0',
  });

  useEffect(() => {
    fetchStudents();
  }, [search, shiftFilter]);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', {
        params: { search, shift: shiftFilter },
      });
      setStudents(res.data);
    } catch (error) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', formData);
      toast.success('Student registered successfully!');
      setIsAddModalOpen(false);
      setFormData({
        studentId: '',
        firstName: '',
        lastName: '',
        phone: '',
        parentPhone: '',
        gender: 'MALE',
        shift: 'AFTERNOON',
        classGrade: 'Grade 10',
        monthlyFee: '30.0',
      });
      fetchStudents();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create student');
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  const handleShowQr = async (student: any) => {
    setQrModalStudent(student);
    try {
      const url = await QRCode.toDataURL(student.studentId);
      setQrCodeUrl(url);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-500" /> Student Directory
              </h1>
              <p className="text-xs text-slate-400 mt-1">Manage enrolled students, shifts, and credentials</p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 transition"
            >
              <UserPlus className="w-4 h-4" /> Register New Student
            </button>
          </div>

          {/* Filters & Search */}
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search by name, ID or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
                <button
                  onClick={() => setShiftFilter('')}
                  className={`px-3 py-1.5 rounded-lg transition ${shiftFilter === '' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  All Shifts
                </button>
                <button
                  onClick={() => setShiftFilter('AFTERNOON')}
                  className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${shiftFilter === 'AFTERNOON' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}
                >
                  <Sun className="w-3 h-3" /> Afternoon
                </button>
                <button
                  onClick={() => setShiftFilter('EVENING')}
                  className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${shiftFilter === 'EVENING' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  <Moon className="w-3 h-3" /> Evening
                </button>
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Student ID</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Shift & Grade</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Monthly Fee</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-mono text-blue-400 font-semibold">{student.studentId}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{student.firstName} {student.lastName}</p>
                      <p className="text-[10px] text-slate-500 uppercase">{student.gender}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium ${
                        student.shift === 'AFTERNOON' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      }`}>
                        {student.shift === 'AFTERNOON' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                        {student.shift} • {student.classGrade}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <p>{student.phone || 'N/A'}</p>
                      <p className="text-[10px] text-slate-500">Parent: {student.parentPhone || 'N/A'}</p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-400">${student.monthlyFee}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleShowQr(student)}
                          title="Generate QR Code"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student.id)}
                          title="Delete Student"
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-white text-lg">Register New Student</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Student ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. STD-101"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Shift</label>
                  <select
                    value={formData.shift}
                    onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="AFTERNOON">Afternoon Shift</option>
                    <option value="EVENING">Evening Shift</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Student Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Parent Phone</label>
                  <input
                    type="text"
                    value={formData.parentPhone}
                    onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Class / Grade</label>
                  <input
                    type="text"
                    value={formData.classGrade}
                    onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Monthly Fee ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-blue-600/30"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrModalStudent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-2xl p-6 text-center space-y-4">
            <h3 className="font-bold text-white text-base">Student QR Code Card</h3>
            <p className="text-xs text-slate-400">{qrModalStudent.firstName} {qrModalStudent.lastName} ({qrModalStudent.studentId})</p>
            {qrCodeUrl && (
              <div className="bg-white p-4 rounded-xl inline-block shadow-inner">
                <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
              </div>
            )}
            <button
              onClick={() => setQrModalStudent(null)}
              className="w-full py-2 bg-slate-800 text-slate-300 text-xs font-medium rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
