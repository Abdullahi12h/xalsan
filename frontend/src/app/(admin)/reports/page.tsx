"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Calendar,
  DollarSign,
  Users,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function ReportsPage() {
  const [reportType, setReportType] = useState<'attendance' | 'financial'>('attendance');
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [reportType]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'attendance') {
        const res = await api.get('/attendance/report');
        setReportData(res.data);
      } else {
        const res = await api.get('/payments');
        setReportData(res.data);
      }
    } catch (error) {
      toast.error('Failed to load report dataset');
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, reportType === 'attendance' ? 'Attendance' : 'Financial');
    XLSX.writeFile(wb, `${reportType}_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Report exported to Excel successfully!');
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
                <BarChart3 className="w-6 h-6 text-indigo-500" /> Reports & Analytics Generator
              </h1>
              <p className="text-xs text-slate-400 mt-1">Generate comprehensive operational and financial export data</p>
            </div>
            <button
              onClick={handleExportExcel}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition"
            >
              <FileSpreadsheet className="w-4 h-4" /> Export to Excel (.xlsx)
            </button>
          </div>

          {/* Toggle Type Bar */}
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
            <span className="text-xs text-slate-400 font-medium">Select Report Module:</span>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setReportType('attendance')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  reportType === 'attendance' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Monthly Attendance Breakdown
              </button>
              <button
                onClick={() => setReportType('financial')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  reportType === 'financial' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Financial & Payment Ledger
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {reportType === 'attendance' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                    <th className="py-3.5 px-4">Student ID</th>
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4 text-center">Present</th>
                    <th className="py-3.5 px-4 text-center">Absent</th>
                    <th className="py-3.5 px-4 text-center">Late</th>
                    <th className="py-3.5 px-4 text-right">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {reportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono text-indigo-400 font-semibold">{row.student?.studentId}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {row.student?.firstName} {row.student?.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-center text-emerald-400 font-bold">{row.present}</td>
                      <td className="py-3.5 px-4 text-center text-rose-400 font-bold">{row.absent}</td>
                      <td className="py-3.5 px-4 text-center text-amber-400 font-bold">{row.late}</td>
                      <td className="py-3.5 px-4 text-right font-bold">
                        <span className={`px-2.5 py-1 rounded-full text-xs ${
                          row.percentage >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {row.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                    <th className="py-3.5 px-4">Reference</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {reportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono text-indigo-400 font-semibold">{row.referenceNo}</td>
                      <td className="py-3.5 px-4 text-white font-semibold">
                        {row.student?.firstName} {row.student?.lastName}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">${row.amountPaid}</td>
                      <td className="py-3.5 px-4 uppercase text-[10px] text-slate-400 font-semibold">{row.paymentMethod}</td>
                      <td className="py-3.5 px-4 text-slate-400">{new Date(row.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
