import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Save, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';
import apiClient from '../../api/client';

const DEFAULT_GRADES = [
  { grade: 'A+', minMarks: 90, gradePoint: 4.0, remark: 'Excellent', isPass: true, color: '#004D00' },
  { grade: 'A', minMarks: 80, gradePoint: 4.0, remark: 'Excellent', isPass: true, color: '#38C65B' },
  { grade: 'F', minMarks: 0, gradePoint: 0.0, remark: 'Fail', isPass: false, color: '#ef4444' },
];

const GradeSettings = () => {
  const [grades, setGrades] = useState([]);
  const [passingMarks, setPassingMarks] = useState(80);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await apiClient.get('/admin/grade-config');
      if (data.success) {
        setGrades(data.data.grades);
        setPassingMarks(data.data.passingMarks);
      }
    } catch {
      setGrades(DEFAULT_GRADES);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (index, field, value) => {
    const updated = [...grades];
    updated[index] = { ...updated[index], [field]: value };
    setGrades(updated);
  };

  const addGrade = () => {
    setGrades([...grades, { grade: '', minMarks: 0, gradePoint: 0, remark: '', isPass: true, color: '#31B057' }]);
  };

  const removeGrade = (index) => {
    setGrades(grades.filter((_, i) => i !== index));
  };

  const resetToDefault = () => {
    setGrades(DEFAULT_GRADES);
    setPassingMarks(80);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const sorted = [...grades].sort((a, b) => b.minMarks - a.minMarks);
      const { data } = await apiClient.put('/admin/grade-config', { grades: sorted, passingMarks });
      if (data.success) {
        setGrades(data.data.grades);
        setMsg({ type: 'success', text: 'Dejinta darajooyinka waa la badbaadiyay!' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Khalad ayaa dhacay' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-gray-200"></div>
        <div className="h-64 animate-pulse rounded-xl bg-gray-200"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dejinta Darajooyinka</h1>
          <p className="text-xs text-gray-500 mt-1">Go'aami dhibcaha iyo darajooyinka nidaamka</p>
        </div>
        <div className="flex gap-2">
          <button onClick={resetToDefault} className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
            <RotateCcw className="h-3.5 w-3.5" /> Dib u dejin
          </button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#31B057] rounded-lg hover:bg-[#279a48] transition shadow-md disabled:opacity-50">
            <Save className="h-3.5 w-3.5" /> {saving ? 'Waa badbaadinayaa...' : 'Badbaadi'}
          </button>
        </div>
      </div>

      {msg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 rounded-lg border p-4 text-sm ${
            msg.type === 'success'
              ? 'border-[#38C65B]/30 bg-[#38C65B]/10 text-[#004D00]'
              : 'border-red-200 bg-red-50 text-red-600'
          }`}>
          {msg.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
          {msg.text}
        </motion.div>
      )}

      {/* Passing Marks */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-900 mb-3">Dhibcaha Guusha</h3>
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-gray-600">Dhibco ka yar:</label>
          <input
            type="number"
            value={passingMarks}
            onChange={(e) => setPassingMarks(Number(e.target.value))}
            className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none"
            min={0}
            max={100}
          />
          <span className="text-xs text-gray-500">→ F (Guuldarro)</span>
        </div>
      </div>

      {/* Grade Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Jadwalka Darajooyinka</h3>
          <button onClick={addGrade} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#31B057] bg-[#31B057]/10 rounded-lg hover:bg-[#31B057]/20 transition">
            <Plus className="h-3.5 w-3.5" /> Ku dar darajo
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#004D00] text-white text-[10px] uppercase tracking-widest">
                <th className="px-4 py-3 text-center font-semibold">Darajo</th>
                <th className="px-4 py-3 text-center font-semibold">Dhibco (Min)</th>
                <th className="px-4 py-3 text-center font-semibold">Grade Point</th>
                <th className="px-4 py-3 text-center font-semibold">Sharaxaad</th>
                <th className="px-4 py-3 text-center font-semibold">Xaalad</th>
                <th className="px-4 py-3 text-center font-semibold">C</th>
                <th className="px-4 py-3 text-center font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {grades.map((g, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-center">
                    <input
                      type="text"
                      value={g.grade}
                      onChange={(e) => handleGradeChange(idx, 'grade', e.target.value)}
                      className="w-16 text-center rounded-lg border border-gray-300 px-2 py-1.5 text-sm font-bold text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      value={g.minMarks}
                      onChange={(e) => handleGradeChange(idx, 'minMarks', Number(e.target.value))}
                      className="w-20 text-center rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none"
                      min={0}
                      max={100}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      value={g.gradePoint}
                      onChange={(e) => handleGradeChange(idx, 'gradePoint', Number(e.target.value))}
                      className="w-16 text-center rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none"
                      min={0}
                      max={4}
                      step={0.1}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="text"
                      value={g.remark}
                      onChange={(e) => handleGradeChange(idx, 'remark', e.target.value)}
                      className="w-28 text-center rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-black focus:border-[#31B057] focus:ring-1 focus:ring-[#31B057] outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={g.isPass ? 'pass' : 'fail'}
                      onChange={(e) => handleGradeChange(idx, 'isPass', e.target.value === 'pass')}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold outline-none ${
                        g.isPass
                          ? 'border-[#31B057]/30 bg-[#31B057]/10 text-[#004D00]'
                          : 'border-red-200 bg-red-50 text-red-600'
                      }`}
                    >
                      <option value="pass">Guul</option>
                      <option value="fail">Guuldarro</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="color"
                      value={g.color}
                      onChange={(e) => handleGradeChange(idx, 'color', e.target.value)}
                      className="h-8 w-8 rounded-lg border border-gray-300 cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => removeGrade(idx)} className="text-red-400 hover:text-red-600 transition p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-900 mb-3">Muuqaal (Preview)</h3>
        <div className="flex flex-wrap gap-2">
          {grades.sort((a, b) => b.minMarks - a.minMarks).map((g, idx) => (
            <div key={idx} className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: g.color }}></div>
              <span className="text-sm font-bold text-black">{g.grade}</span>
              <span className="text-xs text-gray-500">≥ {g.minMarks}</span>
              <span className="text-xs text-gray-400">GP: {g.gradePoint}</span>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${g.isPass ? 'bg-[#31B057]/10 text-[#004D00]' : 'bg-red-100 text-red-600'}`}>
                {g.isPass ? 'Guul' : 'Guuldarro'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GradeSettings;
