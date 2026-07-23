import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Plus, Trash2, Edit, RefreshCw } from 'lucide-react';

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({ name: '', faculty: '', hod: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptsRes, facultiesRes] = await Promise.all([
        apiClient.get('/admin/departments'),
        apiClient.get('/admin/faculties')
      ]);

      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
      if (facultiesRes.data.success) setFaculties(facultiesRes.data.data);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({ name: '', faculty: '', hod: '' });
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setEditMode(true);
    setCurrentId(dept._id);
    setFormData({ name: dept.name, faculty: dept.faculty?._id || '', hod: dept.hod || '' });
    setErrorMsg('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (editMode) {
        await apiClient.put(`/admin/department/${currentId}`, formData);
      } else {
        await apiClient.post('/admin/department', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department? This will fail if there are courses linked to it.')) {
      try {
        const { data } = await apiClient.delete(`/admin/department/${id}`);
        if (data.success) {
          fetchData();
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Departments</h1>
          <p className="text-xs text-gray-400 mt-1">Configure academic departments and assigned Heads (HODs).</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex  items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition shadow-md"
        >
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((d) => (
          <div key={d._id} className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">{d.name}</h3>
              <span className="inline-block mt-1 text-[10px] bg-[#31B057]/10 text-[#004D00] px-2 py-0.5 rounded-full dark:bg-[#004D00]/40 dark:text-[#38C65B] font-semibold uppercase tracking-wider">
                {d.faculty?.name}
              </span>
              <div className="mt-4 border-t pt-3 border-gray-50 dark:border-gray-800/40">
                <span className="block text-[10px] uppercase text-gray-400 font-semibold">Head of Department</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{d.hod || 'Assigned soon'}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-3 mt-4 border-gray-50 dark:border-gray-800/40">
              <button
                onClick={() => openEditModal(d)}
                className="rounded border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950 transition"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(d._id)}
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
            <h3 className="text-lg font-bold mb-4">{editMode ? 'Edit Department' : 'Add Department'}</h3>
            
            {errorMsg && (
              <div className="mb-4 p-2.5 rounded bg-red-500/10 text-red-500 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Department Name</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400">Head of Dept (HOD)</label>
                <input
                  type="text"
                  name="hod"
                  value={formData.hod}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400">Linked Faculty</label>
                <select
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleInputChange}
                  required
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                >
                  <option value="">Select Faculty</option>
                  {faculties.map((f) => (
                    <option key={f._id} value={f._id}>{f.name}</option>
                  ))}
                </select>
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

export default AdminDepartments;
