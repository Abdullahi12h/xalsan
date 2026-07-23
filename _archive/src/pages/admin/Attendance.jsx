import React, { useState, useEffect } from 'react';
import apiClient from '../../api/client';
import {
  CalendarCheck,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Users,
  Save,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';

const Attendance = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Local attendance grid state: { [studentId]: status }
  const [attendanceState, setAttendanceState] = useState({});
  const [remarksState, setRemarksState] = useState({});
  
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch students and courses
      const [stRes, crsRes, attRes] = await Promise.all([
        apiClient.get('/admin/students?limit=100'),
        apiClient.get('/admin/courses'),
        apiClient.get(`/attendance/logs?date=${selectedDate}${selectedCourse ? `&course=${selectedCourse}` : ''}`)
      ]);

      if (stRes.data.success) {
        setStudents(stRes.data.data);
      }
      if (crsRes.data.success) {
        setCourses(crsRes.data.data);
      }

      // Map existing attendance records if any
      const initialMap = {};
      const initialRemarks = {};

      stRes.data.data.forEach((st) => {
        initialMap[st._id] = 'Present'; // default status
        initialRemarks[st._id] = '';
      });

      if (attRes.data.success && attRes.data.data.length > 0) {
        attRes.data.data.forEach((rec) => {
          if (rec.student?._id) {
            initialMap[rec.student._id] = rec.status;
            initialRemarks[rec.student._id] = rec.remarks || '';
          }
        });
      }

      setAttendanceState(initialMap);
      setRemarksState(initialRemarks);
    } catch (err) {
      console.error('Failed to load attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate, selectedCourse]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleRemarkChange = (studentId, remark) => {
    setRemarksState((prev) => ({
      ...prev,
      [studentId]: remark
    }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((s) => {
      updated[s._id] = status;
    });
    setAttendanceState(updated);
  };

  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      const records = students.map((st) => ({
        studentId: st._id,
        status: attendanceState[st._id] || 'Present',
        remarks: remarksState[st._id] || ''
      }));

      const res = await apiClient.post('/attendance/mark', {
        date: selectedDate,
        course: selectedCourse || null,
        records
      });

      if (res.data.success) {
        setMessage({ type: 'success', text: 'Taloogada (Attendance) si guul leh ayaa loo kaydiyay!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay marka xaadirinta la kaydinayay' });
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
  );

  // Compute metrics for selected date
  const presentCount = Object.values(attendanceState).filter((st) => st === 'Present').length;
  const absentCount = Object.values(attendanceState).filter((st) => st === 'Absent').length;
  const lateCount = Object.values(attendanceState).filter((st) => st === 'Late').length;
  const excusedCount = Object.values(attendanceState).filter((st) => st === 'Excused').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="h-7 w-7 text-[#31B057]" />
            Nidaamka Taloogada Ardayda (Attendance System)
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Xaadirinta ardayda (Jooga, Maqan, Soo daahay, Fasaxan) maalin kasta ama maado kasta
          </p>
        </div>
        <button
          onClick={handleSaveAttendance}
          disabled={saving || students.length === 0}
          className="flex items-center gap-2 rounded-lg bg-[#31B057] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#289647] shadow-sm transition-all disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Kaydinayaa...' : 'Kaydi Xaadirinta'}
        </button>
      </div>

      {message.text && (
        <div
          className={`rounded-xl p-4 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300'
              : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Control Bar: Date & Course Picker */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Taariikhda (Date)
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Maadada (Course - Optional)
          </label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">-- Dhammaan Maadooyinka --</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Raadi Arday
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Magaca ama ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-2 pl-9 text-sm focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Quick Summary Cards & Quick Set Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-green-100 bg-green-50/50 p-4 dark:border-green-900/30 dark:bg-green-950/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-green-700 dark:text-green-400 font-medium">Jooga (Present)</span>
              <p className="text-2xl font-extrabold text-green-800 dark:text-green-300 mt-1">{presentCount}</p>
            </div>
            <button
              onClick={() => handleMarkAll('Present')}
              className="rounded-lg bg-green-200/60 px-2 py-1 text-xs font-bold text-green-800 hover:bg-green-200"
            >
              Set All
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-red-100 bg-red-50/50 p-4 dark:border-red-900/30 dark:bg-red-950/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-red-700 dark:text-red-400 font-medium">Maqan (Absent)</span>
              <p className="text-2xl font-extrabold text-red-800 dark:text-red-300 mt-1">{absentCount}</p>
            </div>
            <button
              onClick={() => handleMarkAll('Absent')}
              className="rounded-lg bg-red-200/60 px-2 py-1 text-xs font-bold text-red-800 hover:bg-red-200"
            >
              Set All
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 dark:border-amber-900/30 dark:bg-amber-950/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">Soo Daahay (Late)</span>
              <p className="text-2xl font-extrabold text-amber-800 dark:text-amber-300 mt-1">{lateCount}</p>
            </div>
            <button
              onClick={() => handleMarkAll('Late')}
              className="rounded-lg bg-amber-200/60 px-2 py-1 text-xs font-bold text-amber-800 hover:bg-amber-200"
            >
              Set All
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4 dark:border-purple-900/30 dark:bg-purple-950/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-purple-700 dark:text-purple-400 font-medium">Fasaxan (Excused)</span>
              <p className="text-2xl font-extrabold text-purple-800 dark:text-purple-300 mt-1">{excusedCount}</p>
            </div>
            <button
              onClick={() => handleMarkAll('Excused')}
              className="rounded-lg bg-purple-200/60 px-2 py-1 text-xs font-bold text-purple-800 hover:bg-purple-200"
            >
              Set All
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Grid Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Ardayga</th>
                <th className="px-6 py-3">ID Number</th>
                <th className="px-6 py-3 text-center">Xaaladda Xaadirinta (Status)</th>
                <th className="px-6 py-3">Fikir / Xusuusin (Remarks)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-gray-500">
                    Waa la soo rarayaa ardayda...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-gray-500">
                    Lama helin arday
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const currentStatus = attendanceState[s._id] || 'Present';
                  return (
                    <tr key={s._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                        {s.fullName}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-gray-500">
                        {s.studentId}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {[
                            { id: 'Present', label: 'Jooga', color: 'bg-green-600 text-white' },
                            { id: 'Absent', label: 'Maqan', color: 'bg-red-600 text-white' },
                            { id: 'Late', label: 'Daahay', color: 'bg-amber-500 text-white' },
                            { id: 'Excused', label: 'Fasax', color: 'bg-purple-600 text-white' }
                          ].map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => handleStatusChange(s._id, st.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                                currentStatus === st.id
                                  ? `${st.color} shadow-sm scale-105`
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          placeholder="Fikir gow ah..."
                          value={remarksState[s._id] || ''}
                          onChange={(e) => handleRemarkChange(s._id, e.target.value)}
                          className="w-full rounded-lg border border-gray-200 p-1.5 text-xs focus:border-[#31B057] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
