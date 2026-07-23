import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Plus, Trash2, Edit, RefreshCw } from 'lucide-react';

const AdminSemesters = () => {
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', academicYear: '', startDate: '', endDate: '', isCurrent: false
  });
  
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchSemesters = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/admin/semesters');
      if (data.success) {
        setSemesters(data.data);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({
      name: '', academicYear: '', startDate: '', endDate: '', isCurrent: false
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (sem) => {
    setEditMode(true);
    setCurrentId(sem._id);
    setFormData({
      name: sem.name,
      academicYear: sem.academicYear,
      startDate: sem.startDate ? new Date(sem.startDate).toISOString().split('T')[0] : '',
      endDate: sem.endDate ? new Date(sem.endDate).toISOString().split('T')[0] : '',
      isCurrent: sem.isCurrent
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (editMode) {
        await apiClient.put(`/admin/semester/${currentId}`, formData);
      } else {
        await apiClient.post('/admin/semester', formData);
      }
      setShowModal(false);
      fetchSemesters();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this semester? This will fail if there are student grades linked to it.')) {
      try {
        const { data } = await apiClient.delete(`/admin/semester/${id}`);
        if (data.success) {
          fetchSemesters();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/4 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-64 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Semesters</h1>
          <p className="text-xs text-gray-400 mt-1">Configure study terms, active sessions, and duration windows.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex  items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition shadow-md"
        >
          <Plus className="h-4 w-4" /> Add Semester
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {semesters.map((s) => (
          <div key={s._id} className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <h3 className="font-bold text-gray-950 dark:text-white text-base">{s.name}</h3>
                {s.isCurrent && (
                  <span className="bg-[#38C65B]/20 text-[#004D00] px-2 py-0.5 rounded text-[10px] dark:bg-[#38C65B]/40 dark:text-[#38C65B] font-bold">
                    Active Term
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">Year: {s.academicYear}</p>
              
              <div className="mt-4 border-t pt-3 border-gray-50 dark:border-gray-800/40 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-[10px] uppercase text-gray-400">Start Date</span>
                  <span className="font-semibold">{new Date(s.startDate).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-gray-400">End Date</span>
                  <span className="font-semibold">{new Date(s.endDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-3 mt-4 border-gray-50 dark:border-gray-800/40">
              <button
                onClick={() => openEditModal(s)}
                className="rounded border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-955 transition"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(s._id)}
                className="rounded border border-gray-200 p-1.5 text-red-500 hover:bg-red-50 dark:border-gray-800 dark:hover:bg-red-950/20 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50" onClick={() => setShowModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 dark:bg-gray-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">{editMode ? 'Edit Semester' : 'Add Semester'}</h3>
            
            {errorMsg && (
              <div className="mb-4 p-2.5 rounded bg-red-500/10 text-red-500 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Semester Name</label>
                <input
                  type="text"
                  required
                  name="name"
                  placeholder="Semester 1"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400">Academic Year</label>
                <input
                  type="text"
                  required
                  name="academicYear"
                  placeholder="2025-2026"
                  value={formData.academicYear}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Start Date</label>
                  <input
                    type="date"
                    required
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">End Date</label>
                  <input
                    type="date"
                    required
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isCurrent"
                  id="isCurrent"
                  checked={formData.isCurrent}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-[#31B057] focus:ring-[#31B057]"
                />
                <label htmlFor="isCurrent" className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Mark as Current Active Semester
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4 mt-6 border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded bg-[#31B057] px-5 py-2 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSemesters;
