<<<<<<< HEAD
import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function AddTransactionModal({ isOpen, onClose, onAddTransaction }) {
  const [formData, setFormData] = useState({
    student: '',
    type: 'Semester Fee',
    amount: '',
    status: 'Paid',
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.student.trim() || !formData.amount.trim()) return;

    onAddTransaction({
      student: formData.student.trim(),
      type: formData.type,
      amount: formData.amount.startsWith('₹') ? formData.amount.trim() : `₹${formData.amount.trim()}`,
      status: formData.status,
    });

    setFormData({ student: '', type: 'Semester Fee', amount: '', status: 'Paid' });
    onClose();
  };

=======
import React, { useState, useEffect, useMemo } from 'react';
import { X, Search, CheckCircle2, Lock } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export default function AddTransactionModal({ isOpen, onClose, onAddTransaction }) {
  const [formData, setFormData] = useState({
    student_id: '',
    student_name: '',
    department: '',
    semester: '',
    payment_type: 'Semester Fee',
    amount: '',
    payment_status: 'Paid',
  });
  const [students, setStudents] = useState([]);
  const [studentQuery, setStudentQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;

    fetch(`${API_BASE_URL}/student/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setStudents(data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const matchingStudents = useMemo(() => {
    const trimmed = studentQuery.trim();
    if (!trimmed) return [];

    const lowerQuery = trimmed.toLowerCase();
    const isIdSearch =
      lowerQuery.startsWith('stu') || /\d/.test(lowerQuery);

    if (!isIdSearch && trimmed.length < 3) {
      return [];
    }

    return students.filter((s) => {
      const name = (s.student_name || '').toLowerCase();
      const id = (s.student_id || '').toLowerCase();

      if (isIdSearch) {
        return id.startsWith(lowerQuery) || id.includes(lowerQuery);
      }
      return name.startsWith(lowerQuery);
    });
  }, [students, studentQuery]);

  if (!isOpen) return null;

  const handleSelectStudent = (studentObj) => {
    const semMatch = String(studentObj.semester || '').match(/(\d+)/);
    setFormData((prev) => ({
      ...prev,
      student_id: studentObj.student_id,
      student_name: studentObj.student_name || '',
      department: studentObj.department || '',
      semester: semMatch ? semMatch[1] : '',
    }));
    setStudentQuery(`${studentObj.student_name} (${studentObj.student_id})`);
    setShowSuggestions(false);
    setFormError('');
  };

  const handleQueryChange = (e) => {
    const value = e.target.value;
    setStudentQuery(value);
    setShowSuggestions(true);

    setFormData((prev) => ({
      ...prev,
      student_id: '',
      student_name: '',
      department: '',
      semester: '',
    }));
  };

  const handleClearSelectedStudent = () => {
    setStudentQuery('');
    setShowSuggestions(false);
    setFormError('');
    setFormData((prev) => ({
      ...prev,
      student_id: '',
      student_name: '',
      department: '',
      semester: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanAmount = String(formData.amount).replace(/[₹,]/g, '').trim();
    if (!cleanAmount) return;

    if (!formData.student_id) {
      setFormError(
        'Please search and select a student from the dropdown list so their current semester and Student ID can be verified.'
      );
      return;
    }

    if (!formData.semester) {
      setFormError(
        'Selected student does not have an assigned current semester in the database.'
      );
      return;
    }

    try {
      setSubmitting(true);
      await onAddTransaction({
        student_id: formData.student_id,
        student_name: formData.student_name.trim(),
        department: formData.department.trim(),
        semester: Number(formData.semester),
        payment_type: formData.payment_type,
        amount: cleanAmount,
        payment_status: formData.payment_status,
      });

      setFormData({
        student_id: '',
        student_name: '',
        department: '',
        semester: '',
        payment_type: 'Semester Fee',
        amount: '',
        payment_status: 'Paid',
      });
      setStudentQuery('');
      setShowSuggestions(false);
      onClose();
    } catch (err) {
      setFormError(err.message || 'Unable to save transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const trimmedQuery = studentQuery.trim();
  const isIdSearch =
    trimmedQuery.toLowerCase().startsWith('stu') || /\d/.test(trimmedQuery);
  const canShowDropdown =
    showSuggestions &&
    !formData.student_id &&
    (isIdSearch ? trimmedQuery.length >= 1 : trimmedQuery.length >= 3);

>>>>>>> origin/amit
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">Record New Transaction</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
<<<<<<< HEAD
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Student Name & ID *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Priya Sen (STU-1005)"
              value={formData.student}
              onChange={(e) => setFormData({ ...formData, student: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white"
            />
=======
          {formError && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {/* Searchable Student Selector (First 3 letters of name or Student ID) */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Search Student (Type first 3 letters of name or Student ID) *
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. Pri or STU_005"
                value={studentQuery}
                onChange={handleQueryChange}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-9 pr-8 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white"
              />
              {studentQuery && (
                <button
                  type="button"
                  onClick={handleClearSelectedStudent}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {formData.student_id && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified ID: <span className="font-bold">{formData.student_id}</span> • Current Sem:{' '}
                <span className="font-bold">Semester {formData.semester}</span>
              </p>
            )}

            {!formData.student_id && trimmedQuery.length > 0 && trimmedQuery.length < 3 && !isIdSearch && (
              <p className="mt-1 text-[11px] text-slate-400">
                Type at least 3 letters of the student&apos;s name to see matching options...
              </p>
            )}

            {canShowDropdown && (
              <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100">
                {matchingStudents.length > 0 ? (
                  matchingStudents.map((s) => (
                    <button
                      key={s.student_id}
                      type="button"
                      onClick={() => handleSelectStudent(s)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-orange-50/70 transition flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          {s.student_name}{' '}
                          <span className="text-[#F58A07] font-bold">({s.student_id})</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {s.department || 'General'} • Current Sem: {s.semester || '1st'}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          (s.status || '').toLowerCase() === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {s.status || 'Pending Fee'}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-3.5 py-2.5 text-xs text-slate-500">
                    No student found starting with &ldquo;{trimmedQuery}&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student Name
              </label>
              <input
                type="text"
                readOnly
                placeholder="Auto-filled on select"
                value={formData.student_name}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-700 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student ID
              </label>
              <input
                type="text"
                readOnly
                placeholder="Auto-filled on select"
                value={formData.student_id}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-700 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                readOnly
                placeholder="Auto-filled on select"
                value={formData.department}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-700 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                <span>Current Semester</span>
                <Lock className="w-3 h-3 text-slate-400" />
              </label>
              <input
                type="text"
                readOnly
                placeholder="Current Sem Only"
                value={formData.semester ? `Semester ${formData.semester}` : ''}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 cursor-not-allowed"
              />
            </div>
>>>>>>> origin/amit
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fee Category
              </label>
              <select
<<<<<<< HEAD
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
=======
                value={formData.payment_type}
                onChange={(e) => setFormData({ ...formData, payment_type: e.target.value })}
>>>>>>> origin/amit
                className="w-full px-3 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white"
              >
                <option value="Semester Fee">Semester Fee</option>
                <option value="Exam Form Fee">Exam Form Fee</option>
                <option value="Library Fine">Library Fine</option>
                <option value="Lab Fee">Lab Fee</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount (₹) *
              </label>
              <input
<<<<<<< HEAD
                type="text"
                required
                placeholder="e.g. 18,500"
=======
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="e.g. 18500"
>>>>>>> origin/amit
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Status
            </label>
            <select
<<<<<<< HEAD
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
=======
              value={formData.payment_status}
              onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}
>>>>>>> origin/amit
              className="w-full px-3 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
<<<<<<< HEAD
=======
              disabled={submitting}
>>>>>>> origin/amit
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
<<<<<<< HEAD
              className="px-5 py-2 text-xs font-semibold text-white bg-[#F58A07] hover:bg-amber-600 rounded-xl shadow-sm cursor-pointer"
            >
              Save Receipt
=======
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#F58A07] hover:bg-amber-600 rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Receipt'}
>>>>>>> origin/amit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}