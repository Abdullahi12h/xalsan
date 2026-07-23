"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  CreditCard,
  PlusCircle,
  AlertCircle,
  FileText,
  Printer,
  CheckCircle,
  Search,
  X,
  DollarSign,
} from 'lucide-react';

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<'payments' | 'debtors'>('payments');
  const [payments, setPayments] = useState<any[]>([]);
  const [debtors, setDebtors] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [receiptModalPayment, setReceiptModalPayment] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    studentId: '',
    amountPaid: '',
    paymentMethod: 'CASH',
    paymentMonth: new Date().getMonth() + 1,
    paymentYear: new Date().getFullYear(),
    notes: '',
  });

  useEffect(() => {
    fetchPayments();
    fetchDebtors();
    fetchStudents();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      setPayments(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDebtors = async () => {
    try {
      const res = await api.get('/payments/debtors');
      setDebtors(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCollectPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/payments', formData);
      toast.success('Payment collected successfully!');
      setIsCollectModalOpen(false);
      fetchPayments();
      fetchDebtors();

      // Show receipt modal
      setReceiptModalPayment(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to process payment');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-amber-500" /> Payments & Debtors
              </h1>
              <p className="text-xs text-slate-400 mt-1">Track monthly fees, receipts, and outstanding debts</p>
            </div>
            <button
              onClick={() => setIsCollectModalOpen(true)}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-amber-600/30 flex items-center gap-2 transition"
            >
              <PlusCircle className="w-4 h-4" /> Collect Student Payment
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-800 gap-6 text-sm font-semibold">
            <button
              onClick={() => setActiveTab('payments')}
              className={`pb-3 transition flex items-center gap-2 ${
                activeTab === 'payments' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <CreditCard className="w-4 h-4" /> Payment Logs ({payments.length})
            </button>
            <button
              onClick={() => setActiveTab('debtors')}
              className={`pb-3 transition flex items-center gap-2 ${
                activeTab === 'debtors' ? 'text-rose-400 border-b-2 border-rose-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <AlertCircle className="w-4 h-4 text-rose-500" /> Unpaid Debtors ({debtors.length})
            </button>
          </div>

          {/* Payments View */}
          {activeTab === 'payments' && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                    <th className="py-3.5 px-4">Receipt Ref</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Period</th>
                    <th className="py-3.5 px-4">Amount Paid</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono text-amber-400 font-semibold">{p.referenceNo}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {p.student?.firstName} {p.student?.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        Month {p.paymentMonth} / {p.paymentYear}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">${p.amountPaid}</td>
                      <td className="py-3.5 px-4 uppercase text-[10px] text-slate-400 font-semibold">{p.paymentMethod}</td>
                      <td className="py-3.5 px-4 text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setReceiptModalPayment(p)}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition"
                        >
                          <FileText className="w-3.5 h-3.5" /> View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Debtors View */}
          {activeTab === 'debtors' && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                    <th className="py-3.5 px-4">Student ID</th>
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Shift & Grade</th>
                    <th className="py-3.5 px-4">Parent Phone</th>
                    <th className="py-3.5 px-4">Total Outstanding Debt</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {debtors.map((d) => (
                    <tr key={d.student.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono text-rose-400 font-semibold">{d.student.studentId}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {d.student.firstName} {d.student.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {d.student.shift} • {d.student.classGrade}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{d.student.parentPhone || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-bold text-rose-400">${d.totalDebt}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              studentId: d.student.id,
                              amountPaid: d.totalDebt.toString(),
                            });
                            setIsCollectModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-medium transition"
                        >
                          Clear Payment
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Collect Payment Modal */}
      {isCollectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-white text-lg">Collect Student Fee</h3>
              <button onClick={() => setIsCollectModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCollectPayment} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Select Student *</label>
                <select
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                >
                  <option value="">-- Choose Student --</option>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.studentId} - {st.firstName} {st.lastName} (${st.monthlyFee}/mo)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Amount Paid ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="30.00"
                    value={formData.amountPaid}
                    onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  >
                    <option value="CASH">Cash</option>
                    <option value="EVC_PLUS">EVC Plus / Mobile</option>
                    <option value="BANK">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Month</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={formData.paymentMonth}
                    onChange={(e) => setFormData({ ...formData, paymentMonth: parseInt(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
                  <input
                    type="number"
                    value={formData.paymentYear}
                    onChange={(e) => setFormData({ ...formData, paymentYear: parseInt(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-amber-600/30"
                >
                  Submit Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptModalPayment && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="text-center pb-4 border-b border-slate-200">
              <h2 className="font-bold text-lg text-slate-900">PAYMENT RECEIPT</h2>
              <p className="text-xs text-slate-500">Ref: {receiptModalPayment.referenceNo}</p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-semibold text-slate-900">
                  {receiptModalPayment.student?.firstName} {receiptModalPayment.student?.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student ID:</span>
                <span className="font-mono text-slate-900">{receiptModalPayment.student?.studentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Period:</span>
                <span className="text-slate-900">
                  Month {receiptModalPayment.paymentMonth} / {receiptModalPayment.paymentYear}
                </span>
              </div>
              <div className="flex justify-between border-t border-b border-slate-200 py-2 my-2">
                <span className="font-bold text-slate-900">Amount Paid:</span>
                <span className="font-bold text-emerald-600 text-sm">${receiptModalPayment.amountPaid}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="uppercase text-slate-900">{receiptModalPayment.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span className="text-slate-900">{new Date(receiptModalPayment.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
              <button
                onClick={() => setReceiptModalPayment(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
