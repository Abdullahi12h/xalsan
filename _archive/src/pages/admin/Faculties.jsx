import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Plus, Trash2, Edit, RefreshCw } from 'lucide-react';

const AdminFaculties = () => {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', dean: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFaculties = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/admin/faculties');
      if (data.success) {
        setFaculties(data.data);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({ name: '', description: '', dean: '' });
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (faculty) => {
    setEditMode(true);
    setCurrentId(faculty._id);
    setFormData({ name: faculty.name, description: faculty.description || '', dean: faculty.dean || '' });
    setErrorMsg('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (editMode) {
        await apiClient.put(`/admin/faculty/${currentId}`, formData);
      } else {
        await apiClient.post('/admin/faculty', formData);
      }
      setShowModal(false);
      fetchFaculties();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Ficilka way fashilantay');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Ma hubtaa inaad tirtirto macacidan? Tani way fashilantaa haddii ay jiraan qaybo ku xiran.')) {
      try {
        const { data } = await apiClient.delete(`/admin/faculty/${id}`);
        if (data.success) {
          fetchFaculties();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Tirtiriddu way fashilantay');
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Macaahidda</h1>
          <p className="text-xs text-gray-400 mt-1">Deji qaybaha waxbarashada.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#38C65B] transition shadow-md"
        >
          <Plus className="h-4 w-4" /> Ku Dar Macacid
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {faculties.map((f) => (
          <div key={f._id} className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">{f.name}</h3>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{f.description || 'Faahfaahin ma jiro'}</p>
              <div className="mt-4 border-t pt-3 border-gray-50 dark:border-gray-800/40">
                <span className="block text-[10px] uppercase text-gray-400 font-semibold">Guddoomiyaha Macacida</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{f.dean || 'Dhawaan ayaa loo magacaabi'}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-3 mt-4 border-gray-50 dark:border-gray-800/40">
              <button
                onClick={() => openEditModal(f)}
                className="rounded border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950 transition"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(f._id)}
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
            <h3 className="text-lg font-bold mb-4">{editMode ? 'Bedel Macacida' : 'Ku Dar Macacid'}</h3>
            
            {errorMsg && (
              <div className="mb-4 p-2.5 rounded bg-red-500/10 text-red-500 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Magaca Macacida</label>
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
                <label className="block text-xs font-semibold text-gray-400">Guddoomiyaha</label>
                <input
                  type="text"
                  name="dean"
                  value={formData.dean}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400">Faahfaahin</label>
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              <div className="flex justify-end gap-2 border-t pt-4 mt-6 border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded bg-[#31B057] px-5 py-2 text-xs font-semibold text-white hover:bg-[#38C65B] disabled:opacity-50"
                >
                  {isSubmitting ? 'Kaydinaya...' : 'Kaydi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFaculties;
