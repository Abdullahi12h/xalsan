import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Search, Plus, Trash2, Edit, Upload, Send, X } from 'lucide-react';
import * as XLSX from 'xlsx';

const AdminResults = () => {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);

  const [bulkSemester, setBulkSemester] = useState('');
  const [bulkCourse, setBulkCourse] = useState('');
  const [bulkMarks, setBulkMarks] = useState({});
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkMsg, setBulkMsg] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    student: '', semester: '', course: '', marks: 0
  });

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resultsRes, studentsRes, coursesRes, semRes] = await Promise.all([
        apiClient.get(`/admin/results?search=${search}&semester=${semesterFilter}&course=${courseFilter}&page=${page}`),
        apiClient.get('/admin/students?limit=1000'),
        apiClient.get('/admin/courses'),
        apiClient.get('/admin/semesters')
      ]);
      if (resultsRes.data.success) {
        setResults(resultsRes.data.data);
        setTotalPages(resultsRes.data.totalPages);
      }
      if (studentsRes.data.success) setStudents(studentsRes.data.data);
      if (coursesRes.data.success) setCourses(coursesRes.data.data);
      if (semRes.data.success) setSemesters(semRes.data.data);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, semesterFilter, courseFilter, page]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const { data } = await apiClient.post('/admin/result', formData);
      if (data.success) {
        setStatusMsg({ type: 'success', text: 'Natiijadu si guul ah ayaa loo daray!' });
        setShowAddModal(false);
        setFormData({ student: '', semester: '', course: '', marks: 0 });
        fetchData();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa ka dhacday' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const { data } = await apiClient.put(`/admin/result/${currentResult._id}`, { marks: formData.marks });
      if (data.success) {
        setStatusMsg({ type: 'success', text: 'Natiijadu si guul ah ayaa loo cusbooneysiiyay!' });
        setShowEditModal(false);
        fetchData();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tirtiritaan natiijadan si joogta ah?')) {
      try {
        await apiClient.delete(`/admin/result/${id}`);
        fetchData();
      } catch {
        alert('Tirtiriddu way fashilantay');
      }
    }
  };

  const handlePublish = async () => {
    if (!semesterFilter && !courseFilter) {
      alert('Fadlan dooro Wasilidda ama Koorsada si aad u daabacdo.');
      return;
    }
    if (window.confirm('Dhammaan natiijooyinka sugaya ma daabacaysaa?')) {
      try {
        const { data } = await apiClient.post('/admin/results/publish', { semester: semesterFilter, course: courseFilter });
        alert(data.message);
        fetchData();
      } catch {
        alert('Daabiciddu way fashilantay');
      }
    }
  };

  const handleUnpublish = async () => {
    if (!semesterFilter && !courseFilter) {
      alert('Fadlan dooro Wasilidda ama Koorsada.');
      return;
    }
    if (window.confirm('Dhammaan natiijooyinka ma ka saaraaysaa daabicidda?')) {
      try {
        const { data } = await apiClient.post('/admin/results/unpublish', { semester: semesterFilter, course: courseFilter });
        alert(data.message);
        fetchData();
      } catch {
        alert('Ka saariddu way fashilantay');
      }
    }
  };

  const handleExcelImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawRows = XLSX.utils.sheet_to_json(ws);
        const response = await apiClient.post('/admin/results/import', { resultsList: rawRows });
        alert(response.data.message);
        fetchData();
      } catch (err) {
        alert('Soo rarida Excel way fashilantay: ' + (err.response?.data?.message || err.message));
      }
    };
    reader.readAsBinaryString(file);
  };

  const openEditModal = (res) => {
    setCurrentResult(res);
    setFormData({
      student: res.student?._id || '',
      semester: res.semester?._id || '',
      course: res.course?._id || '',
      marks: res.marks
    });
    setShowEditModal(true);
  };

  const handleBulkSubmit = async () => {
    if (!bulkSemester || !bulkCourse) {
      setBulkMsg({ type: 'error', text: 'Fadlan dooro Wasilidda iyo Koorsada' });
      return;
    }
    const filled = students
      .filter((s) => bulkMarks[s._id] !== undefined && bulkMarks[s._id] !== '')
      .map((s) => ({ student: s._id, marks: bulkMarks[s._id] }));
    if (filled.length === 0) {
      setBulkMsg({ type: 'error', text: 'Fadlan buuxi dhibcaha ugu yaraan hal arday' });
      return;
    }
    setBulkLoading(true);
    setBulkMsg({ type: '', text: '' });
    try {
      const { data } = await apiClient.post('/admin/results/bulk', { semester: bulkSemester, course: bulkCourse, results: filled });
      if (data.success) {
        setBulkMsg({ type: 'success', text: data.message });
        setShowBulkModal(false);
        setBulkSemester('');
        setBulkCourse('');
        setBulkMarks({});
        fetchData();
      }
    } catch (err) {
      setBulkMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay' });
    } finally {
      setBulkLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="h-8 sm:h-10 w-1/3 animate-pulse rounded-lg bg-gray-200"></div>
        <div className="h-48 sm:h-64 w-full animate-pulse rounded-xl bg-gray-200"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Maamulida Natiijooyinka</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-1">Soo rar dhibcaha, xisaabi GPA, oo daaboqo darajooyinka.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <label className="flex items-center gap-1.5 sm:gap-2 rounded-lg border border-gray-200 bg-white px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-gray-600 cursor-pointer hover:bg-gray-50 transition">
            <Upload className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> <span className="hidden xs:inline">Soo rar</span> Excel
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelImport} />
          </label>
          <button onClick={handleUnpublish}
            className="flex items-center gap-1.5 sm:gap-2 rounded-lg border border-gray-200 bg-white px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-amber-600 hover:bg-gray-50 transition">
            <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> <span className="hidden sm:inline">Kadhaafto</span> Daabac
          </button>
          <button onClick={handlePublish}
            className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[#31B057] px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-white hover:bg-[#38C65B] transition">
            <Send className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Daabac
          </button>
          <button onClick={() => setShowBulkModal(true)}
            className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[#004D00] px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-white hover:bg-[#003300] transition shadow-md">
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Dhammaan
          </button>
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[#31B057] px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-white hover:bg-[#279a48] transition shadow-md">
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Ku Dar
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 rounded-xl border border-gray-150 bg-white p-3 sm:p-4 shadow-sm">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="h-4 w-4" />
          </div>
          <input type="text" placeholder="Raadi ardayga..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057]" />
        </div>
        <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)}
          className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm text-gray-700 focus:outline-none">
          <option value="">Dhammaan Wasilooyinka</option>
          {semesters.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.academicYear})</option>
          ))}
        </select>
        <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}
          className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm text-gray-700 focus:outline-none">
          <option value="">Dhammaan Koorsooyinka</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.code} - {c.name}</option>
          ))}
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
        {results.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400">Darajooyin ma laha.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/40 text-xs uppercase text-gray-400 font-semibold">
                  <th className="px-6 py-4">Ardayga</th>
                  <th className="px-6 py-4">Wasilidda</th>
                  <th className="px-6 py-4">Koorsada</th>
                  <th className="px-6 py-4 text-center">Dhibcaha</th>
                  <th className="px-6 py-4 text-center">Darajo</th>
                  <th className="px-6 py-4 text-center">GP</th>
                  <th className="px-6 py-4 text-center">Xaaladda</th>
                  <th className="px-6 py-4 text-right">Ficillada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {results.map((res) => (
                  <tr key={res._id} className="text-gray-700 hover:bg-gray-50/40 transition">
                    <td className="px-6 py-4">
                      <span className="block font-bold text-gray-900">{res.student?.fullName}</span>
                      <span className="text-[10px] text-gray-400">{res.student?.studentId}</span>
                    </td>
                    <td className="px-6 py-4 text-xs">{res.semester?.name} ({res.semester?.academicYear})</td>
                    <td className="px-6 py-4">
                      <span className="block font-semibold text-gray-900 text-xs">{res.course?.code}</span>
                      <span className="text-[10px] text-gray-400">{res.course?.name}</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">{res.marks}%</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-extrabold ${
                        res.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-[#31B057]/10 text-[#004D00]'
                      }`}>{res.grade}</span>
                    </td>
                    <td className="px-6 py-4 text-center">{res.gradePoint.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        res.status === 'Published' ? 'bg-[#38C65B]/20 text-[#004D00]' : 'bg-amber-100 text-amber-800'
                      }`}>{res.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                      <button onClick={() => openEditModal(res)} className="text-gray-400 hover:text-[#31B057] transition">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(res._id)} className="text-gray-400 hover:text-red-500 transition">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {results.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400 bg-white rounded-xl border border-gray-150 shadow-sm">Darajooyin ma laha.</div>
        ) : (
          results.map((res) => (
            <div key={res._id} className="bg-white rounded-xl border border-gray-150 p-4 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{res.student?.fullName}</h3>
                  <p className="text-[10px] text-gray-400">{res.student?.studentId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditModal(res)} className="text-gray-400 hover:text-[#31B057] transition p-1">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(res._id)} className="text-gray-400 hover:text-red-500 transition p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <span className="text-gray-400">Koorsada</span>
                  <p className="font-semibold text-gray-900">{res.course?.code}</p>
                </div>
                <div>
                  <span className="text-gray-400">Wasilidda</span>
                  <p className="font-semibold text-gray-900">{res.semester?.name}</p>
                </div>
                <div>
                  <span className="text-gray-400">Dhibcaha</span>
                  <p className="font-bold text-gray-900">{res.marks}%</p>
                </div>
                <div>
                  <span className="text-gray-400">GP</span>
                  <p className="font-semibold text-gray-900">{res.gradePoint.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className={`inline-block rounded px-2.5 py-0.5 text-xs font-extrabold ${
                  res.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-[#31B057]/10 text-[#004D00]'
                }`}>{res.grade}</span>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  res.status === 'Published' ? 'bg-[#38C65B]/20 text-[#004D00]' : 'bg-amber-100 text-amber-800'
                }`}>{res.status}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}
            className="rounded border px-3 py-1 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50">Hore</button>
          <span className="text-xs self-center">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="rounded border px-3 py-1 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50">Xiga</button>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50" onClick={() => setShowAddModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base sm:text-lg font-bold mb-4">Ku Dar Dhibco</h3>
            {statusMsg.text && (
              <div className={`mb-4 p-2.5 rounded text-xs font-medium ${statusMsg.type === 'success' ? 'bg-[#38C65B]/10 text-[#31B057]' : 'bg-red-500/10 text-red-500'}`}>
                {statusMsg.text}
              </div>
            )}
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Ardayga</label>
                <select name="student" value={formData.student} onChange={handleInputChange} required
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:border-[#31B057] focus:outline-none">
                  <option value="">Dooro Ardayga</option>
                  {students.map((s) => (<option key={s._id} value={s._id}>{s.fullName} ({s.studentId})</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400">Koorsada</label>
                <select name="course" value={formData.course} onChange={handleInputChange} required
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:border-[#31B057] focus:outline-none">
                  <option value="">Dooro Koorsada</option>
                  {courses.map((c) => (<option key={c._id} value={c._id}>{c.code} - {c.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400">Wasilidda</label>
                <select name="semester" value={formData.semester} onChange={handleInputChange} required
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:border-[#31B057] focus:outline-none">
                  <option value="">Dooro Wasilidda</option>
                  {semesters.map((s) => (<option key={s._id} value={s._id}>{s.name} ({s.academicYear})</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400">Dhibcaha (0 - 100)</label>
                <input type="number" name="marks" min="0" max="100" required value={formData.marks} onChange={handleInputChange}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:border-[#31B057] focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4 mt-4 border-gray-100">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="rounded-lg border px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50">Jooji</button>
                <button type="submit" disabled={isSubmitting}
                  className="rounded-lg bg-[#31B057] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50">
                  {isSubmitting ? 'Kaydinaya...' : 'Ku Dar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50" onClick={() => { setShowBulkModal(false); setBulkMsg({ type: '', text: '' }); }}>
          <div className="w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base sm:text-lg font-bold mb-2">Ku Dar Dhammaan Ardayda</h3>
            <p className="text-[11px] sm:text-xs text-gray-500 mb-4">Dooro Wasilidda iyo Koorsada, ka dibna buuxi dhibcaha</p>

            {bulkMsg.text && (
              <div className={`mb-4 p-2.5 rounded text-xs font-medium ${bulkMsg.type === 'success' ? 'bg-[#38C65B]/10 text-[#31B057]' : 'bg-red-500/10 text-red-500'}`}>
                {bulkMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Wasilidda</label>
                <select value={bulkSemester} onChange={(e) => setBulkSemester(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm focus:border-[#31B057] focus:outline-none">
                  <option value="">Dooro Wasilidda</option>
                  {semesters.map((s) => (<option key={s._id} value={s._id}>{s.name} ({s.academicYear})</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Koorsada</label>
                <select value={bulkCourse} onChange={(e) => setBulkCourse(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm focus:border-[#31B057] focus:outline-none">
                  <option value="">Dooro Koorsada</option>
                  {courses.map((c) => (<option key={c._id} value={c._id}>{c.code} - {c.name}</option>))}
                </select>
              </div>
            </div>

            {bulkSemester && bulkCourse && (
              <div className="flex-1 overflow-y-auto border border-gray-100 rounded-lg max-h-[40vh] sm:max-h-[50vh]">
                {/* Desktop bulk table */}
                <table className="w-full text-sm hidden sm:table">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr className="text-xs uppercase text-gray-400 border-b border-gray-100">
                      <th className="px-4 py-3 text-left w-10">#</th>
                      <th className="px-4 py-3 text-left">Ardayga</th>
                      <th className="px-4 py-3 text-left">Lambarka</th>
                      <th className="px-4 py-3 text-center w-28">Dhibcaha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {students.map((s, idx) => (
                      <tr key={s._id} className="hover:bg-gray-50/40 transition">
                        <td className="px-4 py-2.5 text-gray-400 text-xs">{idx + 1}</td>
                        <td className="px-4 py-2.5 font-semibold text-gray-900 text-xs">{s.fullName}</td>
                        <td className="px-4 py-2.5 text-gray-400 text-xs">{s.studentId}</td>
                        <td className="px-4 py-2.5 text-center">
                          <input type="number" min="0" max="100" placeholder="—"
                            value={bulkMarks[s._id] ?? ''}
                            onChange={(e) => setBulkMarks(prev => ({ ...prev, [s._id]: e.target.value }))}
                            className="w-20 text-center rounded-lg border border-gray-200 px-2 py-1.5 text-xs text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* Mobile bulk cards */}
                <div className="sm:hidden divide-y divide-gray-100">
                  {students.map((s, idx) => (
                    <div key={s._id} className="flex items-center gap-3 px-4 py-3">
                      <span className="text-xs text-gray-400 w-6 text-center shrink-0">{idx + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{s.fullName}</p>
                        <p className="text-[10px] text-gray-400">{s.studentId}</p>
                      </div>
                      <input type="number" min="0" max="100" placeholder="—"
                        value={bulkMarks[s._id] ?? ''}
                        onChange={(e) => setBulkMarks(prev => ({ ...prev, [s._id]: e.target.value }))}
                        className="w-16 text-center rounded-lg border border-gray-200 px-2 py-2 text-xs text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t pt-4 mt-4 border-gray-100">
              <button onClick={() => { setShowBulkModal(false); setBulkMsg({ type: '', text: '' }); }}
                className="rounded-lg border px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50">Jooji</button>
              <button onClick={handleBulkSubmit} disabled={bulkLoading}
                className="rounded-lg bg-[#31B057] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50 shadow-md">
                {bulkLoading ? 'Kaydinaya...' : 'Kaydi Dhammaan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50" onClick={() => setShowEditModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base sm:text-lg font-bold mb-4">Bedel Dhibcaha</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400">Ardayga</label>
                <input type="text" disabled value={currentResult?.student?.fullName}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400">Koorsada</label>
                <input type="text" disabled value={currentResult?.course?.code}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400">Dhibcaha (0 - 100)</label>
                <input type="number" name="marks" min="0" max="100" required value={formData.marks} onChange={handleInputChange}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:border-[#31B057] focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4 mt-4 border-gray-100">
                <button type="button" onClick={() => setShowEditModal(false)}
                  className="rounded-lg border px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50">Jooji</button>
                <button type="submit" disabled={isSubmitting}
                  className="rounded-lg bg-[#31B057] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50">
                  {isSubmitting ? 'Cusbooneysiinaya...' : 'Cusbooneysi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminResults;
