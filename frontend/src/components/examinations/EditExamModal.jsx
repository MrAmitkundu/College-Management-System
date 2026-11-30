import React, { useState, useEffect } from 'react';
import { X, Save, Lock, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function EditExamModal({
  isOpen,
  exam,
  departments = [],
  lockedDepartment = '',
  onClose,
  onEditExam,
}) {
  const [formData, setFormData] = useState({
    department: '',
    subject: '',
    semester: '1',
    date: '',
    time_slot: '',
    room: '',
  });
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && exam) {
      setFormData({
        department: lockedDepartment || exam.department || '',
        subject: exam.subject || '',
        semester: String(exam.semester || '1'),
        date: exam.date || '',
        time_slot: exam.time_slot || '',
        room: exam.room || '',
      });
      setError('');
    }
  }, [isOpen, exam, lockedDepartment]);

  useEffect(() => {
    if (!isOpen) return;

    if (lockedDepartment) {
      setAvailableDepartments([lockedDepartment]);
      return;
    }

    let isMounted = true;
    fetch(`${API_BASE_URL}/departments/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!isMounted) return;
        const merged = Array.from(
          new Set(
            [
              ...(Array.isArray(data) ? data : []),
              ...departments.filter((d) => d && d !== 'All'),
              exam?.department,
            ].filter(Boolean)
          )
        ).sort((a, b) => a.localeCompare(b));
        setAvailableDepartments(merged);
      })
      .catch(() => {
        if (!isMounted) return;
        const fallback = Array.from(
          new Set(
            [
              ...departments.filter((d) => d && d !== 'All'),
              exam?.department,
            ].filter(Boolean)
          )
        ).sort((a, b) => a.localeCompare(b));
        setAvailableDepartments(fallback);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, departments, exam, lockedDepartment]);

  if (!isOpen || !exam) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const effectiveDept = lockedDepartment || formData.department.trim();

    if (!effectiveDept) {
      setError('Department is required.');
      return;
    }
    if (!formData.subject.trim()) {
      setError('Subject name is required.');
      return;
    }
    if (!formData.date) {
      setError('Exam date is required.');
      return;
    }
    if (!formData.time_slot.trim()) {
      setError('Time slot is required.');
      return;
    }
    if (!formData.room.trim()) {
      setError('Room / hall is required.');
      return;
    }

    setSubmitting(true);
    try {
      await onEditExam(exam.exam_id, {
        department: effectiveDept,
        subject: formData.subject.trim(),
        semester: Number(formData.semester),
        date: formData.date,
        time_slot: formData.time_slot.trim(),
        room: formData.room.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to update the examination.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Edit Examination Schedule
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Update paper schedule, timing, or hall assignment
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Read-only Subject Code */}
          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>Subject / Exam Code</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Lock className="w-3 h-3" />
                Cannot be edited
              </span>
            </label>
            <input
              type="text"
              value={exam.exam_id}
              readOnly
              disabled
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
            />
          </div>

          {/* Subject Name */}
          <div>
            <label
              htmlFor="edit-exam-subject"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Subject Name <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-exam-subject"
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              placeholder="e.g. Database Management Systems"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          {/* Department & Semester */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-exam-department"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Department <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-exam-department"
                type="text"
                name="department"
                list="edit-exam-departments"
                value={lockedDepartment || formData.department}
                onChange={handleChange}
                disabled={Boolean(lockedDepartment)}
                required
                placeholder="Select department"
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              />
              <datalist id="edit-exam-departments">
                {availableDepartments.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="edit-exam-semester"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Semester <span className="text-red-500">*</span>
              </label>
              <select
                id="edit-exam-semester"
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-exam-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Exam Date <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-exam-date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="edit-exam-time"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Time Slot <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-exam-time"
                type="text"
                name="time_slot"
                value={formData.time_slot}
                onChange={handleChange}
                required
                placeholder="10:00 AM - 1:00 PM"
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>

          {/* Room / Hall */}
          <div>
            <label
              htmlFor="edit-exam-room"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Room / Hall <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-exam-room"
              type="text"
              name="room"
              value={formData.room}
              onChange={handleChange}
              required
              placeholder="e.g. Room 204 / Main Hall"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 disabled:opacity-60 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}