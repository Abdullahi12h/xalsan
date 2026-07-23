import React, { useState, useEffect, useRef } from 'react';
import apiClient from '../../api/client';
import {
  CreditCard,
  DollarSign,
  UserCheck,
  AlertCircle,
  Search,
  Plus,
  Printer,
  CheckCircle2,
  Clock,
  Filter,
  RefreshCw,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Payments = () => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ totalExpected: 0, totalCollected: 0, totalOutstanding: 0, totalStudents: 0 });
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, PAID, PARTIAL, UNPAID

  // Modals
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Record Payment Form
  const [paymentData, setPaymentData] = useState({
    studentId: '',
    amount: '',
    month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    paymentMethod: 'EVC Plus',
    referenceNo: '',
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const receiptRef = useRef();

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/payments/summary');
      if (res.data.success) {
        setSummary(res.data.data.summary);
        setStudents(res.data.data.students);
        setPayments(res.data.data.payments);
      }
    } catch (err) {
      console.error('Failed to fetch payment summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openRecordModal = (student = null) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (student) {
      setSelectedStudent(student);
      setPaymentData({
        studentId: student._id,
        amount: student.balance > 0 ? student.balance : '',
        month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
        paymentMethod: 'EVC Plus',
        referenceNo: '',
        remarks: ''
      });
    } else {
      setSelectedStudent(null);
      setPaymentData({
        studentId: '',
        amount: '',
        month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
        paymentMethod: 'EVC Plus',
        referenceNo: '',
        remarks: ''
      });
    }
    setIsRecordModalOpen(true);
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!paymentData.studentId || !paymentData.amount) {
      setErrorMsg('Fadlan dooro ardayga oo geli lacagta lagu bixinayo');
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiClient.post('/payments/record', paymentData);
      if (res.data.success) {
        setSuccessMsg('Lacagbixinta waa la diiwaan geliyay si guul leh!');
        setTimeout(() => {
          setIsRecordModalOpen(false);
          fetchData();
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Khalad ayaa dhacay marka lacagta la diiwaan gelinayay');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintReceipt = (payment, student) => {
    setSelectedReceipt({ payment, student });
    setIsReceiptModalOpen(true);
  };

  const printDocument = () => {
    window.print();
  };

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase()) ||
      s.regNumber.toLowerCase().includes(search.toLowerCase());

    const isPaid = (s.balance || 0) === 0 && (s.tuitionFee || 0) > 0;
    const isUnpaid = (s.paidAmount || 0) === 0;
    const isPartial = (s.paidAmount || 0) > 0 && (s.balance || 0) > 0;

    if (filterStatus === 'PAID') return matchesSearch && isPaid;
    if (filterStatus === 'UNPAID') return matchesSearch && isUnpaid;
    if (filterStatus === 'PARTIAL') return matchesSearch && isPartial;
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-7 w-7 text-[#31B057]" />
            Maamulka Lacagaha & Harsaga (Fee Management)
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Diiwaan geli lacagaha ardayda ka soo xarooda oo la soco harsaga ku dhiman
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Cusboonaysii
          </button>
          <button
            onClick={() => openRecordModal()}
            className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-sm font-semibold text-white hover:bg-[#289647] shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" />
            Diiwaan Geli Lacag Bixin
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Lacagta Guud ee Ku Saabsan</p>
              <h3 className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-white">${summary.totalExpected.toLocaleString()}</h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Lacagta Soo Xarootay (Paid)</p>
              <h3 className="mt-2 text-2xl font-extrabold text-[#31B057]">${summary.totalCollected.toLocaleString()}</h3>
            </div>
            <div className="rounded-lg bg-green-50 p-3 text-[#31B057] dark:bg-green-950 dark:text-green-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Harsaga Ku Harsan (Balance)</p>
              <h3 className="mt-2 text-2xl font-extrabold text-red-600 dark:text-red-400">${summary.totalOutstanding.toLocaleString()}</h3>
            </div>
            <div className="rounded-lg bg-red-50 p-3 text-red-600 dark:bg-red-950 dark:text-red-400">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Warta Ardayda (Total Students)</p>
              <h3 className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-white">{summary.totalStudents}</h3>
            </div>
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Kanoo baah magaca, ID-ga ama Reg Number-ka ardayga..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <span className="text-xs text-gray-500 dark:text-gray-400">Xaaladda:</span>
          {['ALL', 'UNPAID', 'PARTIAL', 'PAID'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filterStatus === st
                  ? 'bg-[#31B057] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {st === 'ALL' ? 'Dhammaan' : st === 'UNPAID' ? 'Aan Bixin' : st === 'PARTIAL' ? 'Bixin Qayb' : 'Dhammaaday'}
            </button>
          ))}
        </div>
      </div>

      {/* Student Fees Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-100 px-6 py-4 dark:border-gray-800 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Diiwaanka Harsaga Ardayda (Student Balances)</h2>
          <span className="text-xs text-gray-500">Warta: {filteredStudents.length} arday</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Ardayga (Student)</th>
                <th className="px-6 py-3">ID / Reg No</th>
                <th className="px-6 py-3">Kulliyadda (Faculty)</th>
                <th className="px-6 py-3 text-right">Lacagta Guud</th>
                <th className="px-6 py-3 text-right">Bixiyay</th>
                <th className="px-6 py-3 text-right">Ku Harsan (Balance)</th>
                <th className="px-6 py-3 text-center">Xaaladda</th>
                <th className="px-6 py-3 text-center">Talaabo (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-500">
                    Waa la soo rarayaa khaanadaha...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-500">
                    Lama helin arday u dhiganta raadintaada
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const fee = s.tuitionFee || 0;
                  const paid = s.paidAmount || 0;
                  const bal = s.balance !== undefined ? s.balance : Math.max(0, fee - paid);

                  let statusBadge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-300">
                      <CheckCircle2 className="h-3 w-3" /> Dhammaaday
                    </span>
                  );

                  if (paid === 0 && fee > 0) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 dark:bg-red-900/40 dark:text-red-300">
                        <AlertCircle className="h-3 w-3" /> Aan Bixin
                      </span>
                    );
                  } else if (bal > 0) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        <Clock className="h-3 w-3" /> Bixin Qayb
                      </span>
                    );
                  }

                  return (
                    <tr key={s._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                        {s.fullName}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-gray-500">
                        {s.studentId} / {s.regNumber}
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {s.faculty?.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">
                        ${fee.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-[#31B057]">
                        ${paid.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-extrabold text-red-600 dark:text-red-400">
                        ${bal.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">{statusBadge}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => openRecordModal(s)}
                          className="rounded-lg bg-[#31B057]/10 px-3 py-1.5 text-xs font-semibold text-[#31B057] hover:bg-[#31B057]/20 transition-all"
                        >
                          Diiwaan Geli Lacag
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <AnimatePresence>
        {isRecordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRecordModalOpen(false)}
              className="fixed inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#31B057]" />
                  Diiwaan Geli Lacag Bixin (Record Payment)
                </h3>
                <button
                  onClick={() => setIsRecordModalOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRecordSubmit} className="mt-4 space-y-4">
                {errorMsg && (
                  <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/50 dark:text-red-400">
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div className="rounded-lg bg-green-50 p-3 text-xs text-green-600 dark:bg-green-950/50 dark:text-green-400">
                    {successMsg}
                  </div>
                )}

                {/* Student Select */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Dooro Ardayga *
                  </label>
                  <select
                    value={paymentData.studentId}
                    onChange={(e) => {
                      const st = students.find((s) => s._id === e.target.value);
                      setSelectedStudent(st);
                      setPaymentData({
                        ...paymentData,
                        studentId: e.target.value,
                        amount: st ? (st.balance > 0 ? st.balance : '') : ''
                      });
                    }}
                    required
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">-- Dooro Arday --</option>
                    {students.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.fullName} ({st.studentId}) - Harsaga: ${st.balance !== undefined ? st.balance : (st.tuitionFee - st.paidAmount)}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedStudent && (
                  <div className="rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-800 flex justify-between">
                    <div>
                      <span className="text-gray-500">Lacagta Guud:</span>{' '}
                      <span className="font-semibold">${selectedStudent.tuitionFee || 0}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">La Bixiyay:</span>{' '}
                      <span className="font-semibold text-green-600">${selectedStudent.paidAmount || 0}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Harsaga:</span>{' '}
                      <span className="font-extrabold text-red-600">${selectedStudent.balance || 0}</span>
                    </div>
                  </div>
                )}

                {/* Amount */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Cadadka Lacagta ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="E.g. 50"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                    required
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Habka Lacagbixinta
                  </label>
                  <select
                    value={paymentData.paymentMethod}
                    onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="EVC Plus">EVC Plus (*712*...)</option>
                    <option value="Sahal">Sahal (*888*...)</option>
                    <option value="Premier Wallet">Premier Wallet</option>
                    <option value="Cash">Caddaan (Cash)</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                {/* Reference No */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Lambarka Aqoonsiga Dhigaalka (Ref / Transaction ID)
                  </label>
                  <input
                    type="text"
                    placeholder="E.g. Ref #987654"
                    value={paymentData.referenceNo}
                    onChange={(e) => setPaymentData({ ...paymentData, referenceNo: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Submit */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRecordModalOpen(false)}
                    className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
                  >
                    Kansal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-lg bg-[#31B057] py-2 text-sm font-semibold text-white hover:bg-[#289647] shadow-sm disabled:opacity-50"
                  >
                    {submitting ? 'Kaydinayaa...' : 'Kaydi Lacagta'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Payments;
