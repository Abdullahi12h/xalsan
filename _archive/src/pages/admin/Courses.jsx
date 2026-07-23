import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Plus, Trash2, Edit, BookOpen } from 'lucide-react';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [formData, setFormData] = useState({
    code: '', name: '', creditHours: 3, semester: '', department: '', faculty: '', lecturer: '', status: 'Active'
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [coursesRes, facultiesRes, deptsRes, semRes] = await Promise.all([
        apiClient.get('/admin/courses'),
        apiClient.get('/admin/faculties'),
        apiClient.get('/admin/departments'),
        apiClient.get('/admin/semesters')
      ]);

      if (coursesRes.data.success) setCourses(coursesRes.data.data);
      if (facultiesRes.data.success) setFaculties(facultiesRes.data.data);
      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
      if (semRes.data.success) setSemesters(semRes.data.data);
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
    setFormData({
      code: '', name: '', creditHours: 3, semester: '', department: '', faculty: '', lecturer: '', status: 'Active'
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditMode(true);
    setCurrentId(course._id);
    setFormData({
      code: course.code,
      name: course.name,
      creditHours: course.creditHours,
      semester: course.semester?._id || '',
      department: course.department?._id || '',
      faculty: course.faculty?._id || '',
      lecturer: course.lecturer || '',
      status: course.status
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
        await apiClient.put(`/admin/course/${currentId}`, formData);
      } else {
        await apiClient.post('/admin/course', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Fashilantay');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Ma hubtaa inaad tirtirto maadadan?')) {
      try {
        const { data } = await apiClient.delete(`/admin/course/${id}`);
        if (data.success) {
          fetchData();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Tirtiriddu waxay fashilantay');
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Maadooyinka</h1>
          <p className="text-xs text-gray-400 mt-1">Maamul maadooyinka, saacadaha, iyo macallimiinta.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition shadow-md"
        >
          <Plus className="h-4 w-4" /> Ku Dar Maadada
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div key={c._id} className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-gray-950 dark:text-white text-base">{c.code}: {c.name}</h3>
                <span className="shrink-0 bg-[#31B057]/15 text-[#004D00] px-2 py-0.5 rounded text-[10px] dark:bg-[#31B057]/10 dark:text-[#38C65B] font-bold">
                  {c.creditHours} Saacadood
                </span>
              </div>
              <div className="flex gap-2 flex-wrap mt-2">
                <span className="text-[10px] text-gray-400 font-medium">{c.department?.name || 'N/A'}</span>
                <span className="text-[10px] text-gray-400">•</span>
                <span className="text-[10px] text-gray-400 font-medium">{c.semester?.name || 'N/A'}</span>
              </div>
              <div className="mt-4 border-t pt-3 border-gray-50 dark:border-gray-800/40">
                <span className="block text-[10px] uppercase text-gray-400 font-semibold">Macallinka</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{c.lecturer || 'Ma laha'}</span>
              </div>
            </div>
            <div className="flex justify-between items-center border-t pt-3 mt-4 border-gray-50 dark:border-gray-800/40">
              <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                c.status === 'Active' ? 'bg-[#38C65B]/20 text-[#004D00] dark:bg-[#38C65B]/10 dark:text-[#38C65B]' : 'bg-gray-105 text-gray-700'
              }`}>{c.status === 'Active' ? 'Firciran' : 'Ka gaabnay'}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => openEditModal(c)}
                  className="rounded border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950 transition"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(c._id)}
                  className="rounded border border-gray-200 p-1.5 text-red-500 hover:bg-red-50 dark:border-gray-800 dark:hover:bg-red-950/20 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="text-center py-16">
          <BookOpen className="mx-auto h-10 w-10 text-gray-300 mb-3" />
          <p className="text-sm text-gray-400">Wali ma jiraan maadooyin. Ku dar mid ku jadwalka.</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 overflow-y-auto" onClick={() => setShowModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 dark:bg-gray-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 dark:text-white">{editMode ? 'Wax Ka Beddel Maadada' : 'Ku Dar Maadada'}</h3>

            {errorMsg && (
              <div className="mb-4 p-2.5 rounded bg-red-500/10 text-red-500 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Magaca Maadada</label>
                <input
                  type="text"
                  required
                  name="name"
                  placeholder="Magaca maadada..."
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                />
              </div>

              {editMode ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-400">Koodhka</label>
                      <input type="text" required name="code" value={formData.code} onChange={handleInputChange}
                        className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-400">Saacadaha</label>
                      <input type="number" required name="creditHours" min="1" value={formData.creditHours} onChange={handleInputChange}
                        className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400">Macallinka</label>
                    <input type="text" name="lecturer" value={formData.lecturer} onChange={handleInputChange}
                      className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400">Macadka</label>
                    <select name="faculty" value={formData.faculty} onChange={handleInputChange} required
                      className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                      <option value="">Dooro Macadka</option>
                      {faculties.map((f) => (<option key={f._id} value={f._id}>{f.name}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400">Waaxda</label>
                    <select name="department" value={formData.department} onChange={handleInputChange} required
                      className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                      <option value="">Dooro Waaxda</option>
                      {departments.filter(d => !formData.faculty || d.faculty?._id === formData.faculty).map((d) => (<option key={d._id} value={d._id}>{d.name}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400">Semestarka</label>
                    <select name="semester" value={formData.semester} onChange={handleInputChange} required
                      className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                      <option value="">Dooro Semestarka</option>
                      {semesters.map((s) => (<option key={s._id} value={s._id}>{s.name} ({s.academicYear})</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400">Xaaladda</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}
                      className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                      <option value="Active">Firciran</option>
                      <option value="Inactive">Ka gaabnay</option>
                    </select>
                  </div>
                </>
              ) : (
                <p className="text-[11px] text-gray-400 bg-gray-50 dark:bg-gray-950 rounded-lg px-3 py-2.5 border border-gray-100 dark:border-gray-800">
                  Koodhka, saacadaha, macadka, waaxda, iyo semestarka si otomaatig ah ayaa loo buuxin doonaa.
                </p>
              )}

              <div className="flex justify-end gap-2 border-t pt-4 mt-4 border-gray-100 dark:border-gray-800">
                <button type="button" onClick={() => setShowModal(false)}
                  className="rounded border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300">
                  Jooji
                </button>
                <button type="submit" disabled={isSubmitting}
                  className="rounded bg-[#31B057] px-5 py-2 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50">
                  {isSubmitting ? 'Waa soo raraya...' : 'Kaydi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
