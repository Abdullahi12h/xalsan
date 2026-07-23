import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Search, Plus, Trash2, Edit, RefreshCw, Key, Upload, Download, Check, X, ShieldAlert, Eye } from 'lucide-react';
import * as XLSX from 'xlsx';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewStudent, setViewStudent] = useState(null);
  const [currentStudent, setCurrentStudent] = useState(null);
  
  // Simplified Add form
  const [addData, setAddData] = useState({
    fullName: '',
    parentName: '',
    parentPhone: '',
    facultyId: '',
    departmentId: '',
  });

  // Edit form (full fields)
  const [formData, setFormData] = useState({
    studentId: '', regNumber: '', fullName: '', gender: 'Male', dob: '',
    email: '', phone: '', faculty: '', department: '', program: '',
    admissionYear: new Date().getFullYear(), address: '',
    emergencyContactName: '', emergencyContactRelationship: '', emergencyContactPhone: '',
    password: ''
  });

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);

  const [filteredDepts, setFilteredDepts] = useState([]);

  useEffect(() => {
    if (addData.facultyId) {
      setFilteredDepts(departments.filter(d => d.faculty === addData.facultyId || d.faculty?._id === addData.facultyId));
    } else {
      setFilteredDepts([]);
    }
  }, [addData.facultyId, departments]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, facultiesRes, deptsRes] = await Promise.all([
        apiClient.get(`/admin/students?search=${search}&faculty=${facultyFilter}&department=${deptFilter}&page=${page}`),
        apiClient.get('/admin/faculties'),
        apiClient.get('/admin/departments')
      ]);

      if (studentsRes.data.success) {
        setStudents(studentsRes.data.data);
        setTotalPages(studentsRes.data.totalPages);
      }
      if (facultiesRes.data.success) setFaculties(facultiesRes.data.data);
      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
    } catch (err) {
      console.error('Failed to load data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, facultyFilter, deptFilter, page]);

  // Handle inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Add student submit (simplified)
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const { data } = await apiClient.post('/admin/register-student', {
        fullName: addData.fullName,
        parentName: addData.parentName,
        parentPhone: addData.parentPhone,
        facultyId: addData.facultyId,
        tuitionFee: addData.tuitionFee
      });
      if (data.success) {
        setGeneratedCredentials(data.data);
        setStatusMsg({ type: 'success', text: 'Ardayga waa la diiwaan geliyey!' });
        setAddData({ fullName: '', parentName: '', parentPhone: '', facultyId: '', departmentId: '', tuitionFee: '' });
        fetchData();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit student submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg({ type: '', text: '' });

    const payload = {
      ...formData,
      emergencyContact: {
        name: formData.emergencyContactName,
        relationship: formData.emergencyContactRelationship,
        phone: formData.emergencyContactPhone
      }
    };

    try {
      const { data } = await apiClient.put(`/admin/student/${currentStudent._id}`, payload);
      if (data.success) {
        setStatusMsg({ type: 'success', text: 'Xogta ardayga waa la cusboonaysiiyey!' });
        setShowEditModal(false);
        fetchData();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete student
  const handleDelete = async (id) => {
    if (window.confirm('Ma hubtaa inaad tirtirto ardaygan iyo dhammaan natiijooyinkiisa? Tallaabadan lama soo celin karo.')) {
      try {
        await apiClient.delete(`/admin/student/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Tirtiriddu waa fashilantay');
      }
    }
  };

  // Toggle student active status
  const toggleStatus = async (student) => {
    const nextStatus = student.status === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiClient.put(`/admin/student/${student._id}`, { status: nextStatus });
      fetchData();
    } catch (err) {
      alert('Bedelidda xaaladdu waa fashilantay');
    }
  };

  // Reset password
  const resetPassword = async (student) => {
    if (window.confirm(`Dib u dhig password-ka caadiga ah (Student@123) ardayga ${student.fullName}?`)) {
      try {
        await apiClient.put(`/admin/student/${student._id}/reset-password`);
        alert('Password-ka waa la dib u dhigay!');
      } catch (err) {
        alert('Dib u dhigiddu waa fashilantay');
      }
    }
  };

  // Client side Excel Import
  const handleExcelImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const dataList = XLSX.utils.sheet_to_json(ws);
        
        // POST to backend import
        const response = await apiClient.post('/admin/student/import', { studentsList: dataList });
        alert(response.data.message);
        fetchData();
      } catch (err) {
        alert('Fashilinta Excel: ' + (err.response?.data?.message || err.message));
      }
    };
    reader.readAsBinaryString(file);
  };

  // Export Excel
  const handleExcelExport = () => {
    const headers = [
      { A: 'ID Ardayga', B: 'Lambarka Diiwaanka', C: 'Magac Buuxda', D: 'Email', E: 'Phone', F: 'Macacid', G: 'Kulliyad', H: 'Barnaamij', I: 'Xaalad' }
    ];
    
    const rows = students.map(s => ({
      A: s.studentId,
      B: s.regNumber,
      C: s.fullName,
      D: s.email,
      E: s.phone,
      F: s.faculty?.name || '',
      G: s.department?.name || '',
      H: s.program,
      I: s.status
    }));

    const worksheet = XLSX.utils.json_to_sheet([...headers, ...rows], { skipHeader: true });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Liiska Ardayda");
    XLSX.writeFile(workbook, "Student_Roster.xlsx");
  };

  // Populate form for Edit
  const openEditModal = (student) => {
    setCurrentStudent(student);
    setFormData({
      studentId: student.studentId,
      regNumber: student.regNumber,
      fullName: student.fullName,
      gender: student.gender,
      dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
      email: student.email,
      phone: student.phone,
      faculty: student.faculty?._id || '',
      department: student.department?._id || '',
      program: student.program,
      admissionYear: student.admissionYear,
      address: student.address || '',
      emergencyContactName: student.emergencyContact?.name || '',
      emergencyContactRelationship: student.emergencyContact?.relationship || '',
      emergencyContactPhone: student.emergencyContact?.phone || '',
      password: ''
    });
    setShowEditModal(true);
  };

  return (
    <div className="space-y-8">
      {/* Header action bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Liiska Ardayda</h1>
          <p className="text-xs text-gray-400 mt-1">Diiwaan geli, bedel, eeg liiska ardayda.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Excel Import button wrapper */}
          <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 transition">
            <Upload className="h-3.5 w-3.5" /> Soo dhoofi Excel
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelImport} />
          </label>

          <button
            onClick={handleExcelExport}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 transition"
          >
            <Download className="h-3.5 w-3.5" /> Dhoofi Excel
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition shadow-md"
          >
            <Plus className="h-4 w-4" /> Ku Dar Arday
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 rounded-xl border border-gray-150 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="relative sm:col-span-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Raadi ID, Reg No, Magac..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-[#31B057] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-white"
          />
        </div>

        <div>
          <select
            value={facultyFilter}
            onChange={(e) => setFacultyFilter(e.target.value)}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-gray-300"
          >
            <option value="">Dhammaan Macaahidda</option>
            {faculties.map((f) => (
              <option key={f._id} value={f._id}>{f.name}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 px-3 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#31B057] dark:border-gray-850 dark:bg-gray-950 dark:text-gray-300"
          >
            <option value="">Dhammaan Kulliyadaha</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-xl border border-gray-150 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
        {students.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400">Arday ma jiro ku habboon.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/40 text-xs uppercase text-gray-400 dark:border-gray-800 dark:bg-gray-950/20 font-semibold">
                  <th className="px-6 py-4">ID Ardayga</th>
                  <th className="px-6 py-4">Magac Buuxda</th>
                  <th className="px-6 py-4">Kulliyad</th>
                  <th className="px-6 py-4">Barnaamij</th>
                  <th className="px-6 py-4 text-center">Xaaladda</th>
                  <th className="px-6 py-4 text-right">Ficillo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40">
                {students.map((stu) => (
                  <tr key={stu._id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50/40 dark:hover:bg-gray-900/10 transition">
                    <td className="px-6 py-4 font-semibold text-gray-950 dark:text-white">{stu.studentId}</td>
                    <td className="px-6 py-4 font-medium">{stu.fullName}</td>
                    <td className="px-6 py-4 text-xs">{stu.department?.name}</td>
                    <td className="px-6 py-4 text-xs font-medium">{stu.program}</td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => toggleStatus(stu)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold transition ${
                          stu.status === 'Active'
                            ? 'bg-[#31B057]/10 text-[#31B057] dark:bg-[#31B057]/30 dark:text-[#38C65B]'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'
                        }`}
                      >
                        {stu.status === 'Active' ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        {stu.status === 'Active' ? 'Falan' : 'Joojiyey'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                      <button onClick={() => { setViewStudent(stu); setShowViewModal(true); }} className="text-gray-400 hover:text-[#31B057] transition" title="Eeg Ardayga">
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                      <button onClick={() => openEditModal(stu)} className="text-gray-400 hover:text-[#31B057] transition" title="Bedel Xogta Ardayga">
                        <Edit className="h-4.5 w-4.5" />
                      </button>
                      <button onClick={() => resetPassword(stu)} className="text-gray-400 hover:text-amber-500 transition" title="Dib u dhig Password">
                        <Key className="h-4.5 w-4.5" />
                      </button>
                      <button onClick={() => handleDelete(stu._id)} className="text-gray-400 hover:text-red-500 transition" title="Tirtir Ardayga">
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="rounded border px-3 py-1 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:hover:bg-gray-900"
          >
            Hore
          </button>
          <span className="text-xs self-center">Bogga {page} ka mid ah {totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="rounded border px-3 py-1 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:hover:bg-gray-900"
          >
            Xiga
          </button>
        </div>
      )}

      {/* Add Student Modal - Simplified */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 overflow-y-auto" onClick={() => setShowAddModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 dark:bg-gray-900 shadow-2xl" id="print-credentials-view" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-1 dark:text-white">Diiwaan Gali Arday Cusub</h3>
            <p className="text-xs text-gray-400 mb-4">ID, username, iyo password waa si otomaatig ah loo abuuray.</p>
            
            {statusMsg.text && (
              <div className={`mb-4 p-3 rounded text-xs font-medium ${statusMsg.type === 'success' ? 'bg-[#38C65B]/10 text-[#38C65B]' : 'bg-red-500/10 text-red-500'}`}>
                {statusMsg.text}
              </div>
            )}

            {generatedCredentials ? (
              <div>
                <div id="printable-credentials" className="rounded-lg border-2 border-[#31B057]/20 bg-[#31B057]/5 p-5 text-center dark:border-[#31B057]/30 dark:bg-[#31B057]/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#31B057]">Galaqaadka Ardayga</p>
                  <div className="mt-3 space-y-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-gray-400">ID Ardayga</span>
                      <p className="text-xl font-black text-[#004D00]">{generatedCredentials.studentId}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-gray-400">Username</span>
                      <p className="text-lg font-bold text-gray-800">{generatedCredentials.username}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-gray-400">Password</span>
                      <p className="text-lg font-bold text-gray-800">{generatedCredentials.password}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[10px] text-gray-400">Fadlan kaydso galaqaadkan. Bedel password galitaanka kadib.</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    🖨️ Daabac
                  </button>
                  <button
                    onClick={() => { setShowAddModal(false); setGeneratedCredentials(null); }}
                className="flex-1 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition"
                  >
                    Dhamaystir
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Magac Buuxda Ardayga</label>
                  <input
                    type="text" required
                    name="fullName"
                    placeholder="tusaale. Ahmed Mohamed"
                    value={addData.fullName}
                    onChange={(e) => setAddData(prev => ({ ...prev, fullName: e.target.value }))}
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm dark:bg-gray-950 dark:border-gray-800 focus:ring-1 focus:ring-[#31B057] focus:border-[#31B057] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Magac Waalidka</label>
                  <input
                    type="text" required
                    name="parentName"
                    placeholder="tusaale. Mohamed Ahmed"
                    value={addData.parentName}
                    onChange={(e) => setAddData(prev => ({ ...prev, parentName: e.target.value }))}
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm dark:bg-gray-950 dark:border-gray-800 focus:ring-1 focus:ring-[#31B057] focus:border-[#31B057] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Lambarka Waalidka</label>
                  <input
                    type="text" required
                    name="parentPhone"
                    placeholder="tusaale. +252 61 234 5678"
                    value={addData.parentPhone}
                    onChange={(e) => setAddData(prev => ({ ...prev, parentPhone: e.target.value }))}
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm dark:bg-gray-950 dark:border-gray-800 focus:ring-1 focus:ring-[#31B057] focus:border-[#31B057] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Macacid</label>
                  <select
                    name="facultyId" required
                    value={addData.facultyId}
                    onChange={(e) => setAddData(prev => ({ ...prev, facultyId: e.target.value }))}
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm dark:bg-gray-950 dark:border-gray-800 focus:ring-1 focus:ring-[#31B057] outline-none"
                  >
                    <option value="">Dooro Macacid</option>
                    {faculties.map(f => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Lacagta Bisha (Tuition Fee $)</label>
                  <input
                    type="number"
                    name="tuitionFee"
                    placeholder="tusaale. 50"
                    value={addData.tuitionFee || ''}
                    onChange={(e) => setAddData(prev => ({ ...prev, tuitionFee: e.target.value }))}
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm dark:bg-gray-950 dark:border-gray-800 focus:ring-1 focus:ring-[#31B057] focus:border-[#31B057] outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t pt-4 mt-2 border-gray-100 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => { setShowAddModal(false); setStatusMsg({ type: '', text: '' }); }}
                    className="rounded border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300"
                  >
                    Jooji
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded bg-[#31B057] px-5 py-2 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50"
                  >
                    {isSubmitting ? 'Wuu kaydinayaa...' : 'Diiwaan Geli Arday'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 overflow-y-auto" onClick={() => setShowEditModal(false)}>
          <div className="w-full sm:max-w-2xl bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 dark:bg-gray-900 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 dark:text-white">Bedel Xogta Ardayga</h3>
            
            {statusMsg.text && (
              <div className={`mb-4 p-3 rounded text-xs font-medium ${statusMsg.type === 'success' ? 'bg-[#38C65B]/10 text-[#38C65B]' : 'bg-red-500/10 text-red-500'}`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-400">ID Ardayga</label>
                  <input type="text" required name="studentId" value={formData.studentId} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Lambarka Diiwaanka</label>
                  <input type="text" required name="regNumber" value={formData.regNumber} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-400">Magac Buuxda</label>
                  <input type="text" required name="fullName" value={formData.fullName} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Cinwaanka Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Lambarka Telefoonka</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Macacid</label>
                  <select name="faculty" value={formData.faculty} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                    <option value="">Dooro Macacid</option>
                    {faculties.map(f => <option key={f._id} value={f._id}>{f.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Kulliyad</label>
                  <select name="department" value={formData.department} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                    <option value="">Dooro Kulliyad</option>
                    {departments.filter(d => !formData.faculty || d.faculty?._id === formData.faculty).map(d => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Barnaamij / Shahaado</label>
                  <input type="text" name="program" value={formData.program} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Sanadka Diiwaan gelinta</label>
                  <input type="number" name="admissionYear" value={formData.admissionYear} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Taariikhda Dhalashada</label>
                  <input type="date" name="dob" value={formData.dob} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400">Jinsiyad</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800">
                    <option value="Male">Lab</option>
                    <option value="Female">Dheddig</option>
                    <option value="Other">Kale</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-400">Cinwaanka Guriga</label>
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange}
                    className="mt-1 w-full rounded border px-3 py-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
                </div>
                <div className="sm:col-span-2 border-t pt-3 mt-1 border-gray-100 dark:border-gray-850">
                  <h4 className="text-xs font-bold text-gray-950 dark:text-white uppercase mb-2">Xidhiidhka Degdegga</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400">Magaca Xidhiidhka</label>
                      <input type="text" name="emergencyContactName" value={formData.emergencyContactName} onChange={handleInputChange}
                        className="mt-1 w-full rounded border px-2 py-1 text-sm dark:bg-gray-950 dark:border-gray-800" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400">Xidhiidhka</label>
                      <input type="text" name="emergencyContactRelationship" value={formData.emergencyContactRelationship} onChange={handleInputChange}
                        className="mt-1 w-full rounded border px-2 py-1 text-sm dark:bg-gray-950 dark:border-gray-800" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400">Telefoon</label>
                      <input type="text" name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleInputChange}
                        className="mt-1 w-full rounded border px-2 py-1 text-sm dark:bg-gray-950 dark:border-gray-800" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t pt-4 mt-6 border-gray-100 dark:border-gray-800">
                <button type="button" onClick={() => { setShowEditModal(false); setStatusMsg({ type: '', text: '' }); }}
                  className="rounded border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300">
                  Jooji
                </button>
                <button type="submit" disabled={isSubmitting}
                  className="rounded bg-[#31B057] px-5 py-2 text-xs font-semibold text-white hover:bg-[#279a48] disabled:opacity-50">
                  {isSubmitting ? 'Wuu kaydinayaa...' : 'Kaydi Isbeddelada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Modal */}
      {showViewModal && viewStudent && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 overflow-y-auto" onClick={() => setShowViewModal(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl p-5 sm:p-6 dark:bg-gray-900 shadow-2xl" id="print-view-modal" onClick={(e) => e.stopPropagation()}>
            <div id="printable-student-info">
              <h3 className="text-lg font-bold mb-4 dark:text-white">Xogta Ardayga</h3>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Magac Buuxda</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{viewStudent.fullName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">ID Ardayga</span>
                  <span className="text-sm font-bold text-[#31B057]">{viewStudent.studentId}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Lambarka Diiwaanka</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{viewStudent.regNumber}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Kulliyad / Xarun</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{viewStudent.department?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Macacid</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{viewStudent.faculty?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Barnaamij</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{viewStudent.program || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-xs font-semibold text-gray-400">Xaalad</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${viewStudent.status === 'Active' ? 'bg-[#31B057]/10 text-[#31B057]' : 'bg-red-100 text-red-700'}`}>
                    {viewStudent.status === 'Active' ? 'Falan' : 'Joojiyey'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-5 no-print">
              <button
                onClick={() => window.print()}
                className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                🖨️ Daabac
              </button>
              <button
                onClick={() => { setShowViewModal(false); setViewStudent(null); }}
                className="flex-1 rounded-lg bg-[#31B057] px-4 py-2 text-xs font-semibold text-white hover:bg-[#279a48] transition"
              >
                Xidh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
