import React, { useState, useEffect } from 'react';
import { X, Save, Lock, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const DESIGNATION_OPTIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Head of Department (HOD)',
  'Lecturer',
  'Guest Faculty',
];

export default function EditFacultyModal({
  isOpen,
  faculty,
  departments = [],
  onClose,
  onSuccess,
}) {
  const [formData, setFormData] = useState({
    teacher_name: '',
    department: '',
    designation: '',
    email: '',
    phone_number: '',
  });
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && faculty) {
      setFormData({
        teacher_name: faculty.teacher_name || '',
        department: faculty.department || '',
        designation: faculty.designation || '',
        email: faculty.email || '',
        phone_number: faculty.phone_number || '',
      });
      setError('');
    }
  }, [isOpen, faculty]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    fetch(`${API_BASE_URL}/departments/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!isMounted) return;
        const merged = Array.from(
          new Set([
            ...(Array.isArray(data) ? data : []),
            ...departments.filter((d) => d && d !== 'All'),
            faculty?.department,
          ].filter(Boolean))
        ).sort((a, b) => a.localeCompare(b));
        setAvailableDepartments(merged);
      })
      .catch(() => {
        if (!isMounted) return;
        const fallback = Array.from(
          new Set([
            ...departments.filter((d) => d && d !== 'All'),
            faculty?.department,
          ].filter(Boolean))
        ).sort((a, b) => a.localeCompare(b));
        setAvailableDepartments(fallback);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, departments, faculty]);

  if (!isOpen || !faculty) return null;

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

    if (!formData.teacher_name.trim()) {
      setError('Faculty name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/faculty/${encodeURIComponent(faculty.faculty_id)}/edit/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            teacher_name: formData.teacher_name.trim(),
            department: formData.department.trim(),
            designation: formData.designation.trim(),
            email: formData.email.trim(),
            phone_number: formData.phone_number.trim(),
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const firstError =
          result.detail ||
          (result.teacher_name && result.teacher_name[0]) ||
          (result.email && result.email[0]) ||
          (result.department && result.department[0]) ||
          (result.designation && result.designation[0]) ||
          (result.phone_number && result.phone_number[0]) ||
          'Failed to update faculty details.';
        throw new Error(firstError);
      }

      if (onSuccess) {
        await onSuccess(result);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to update faculty details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Edit Faculty Details
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Update teaching staff information in the database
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

          {/* Read-only Faculty ID */}
          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>Faculty ID</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Lock className="w-3 h-3" />
                Cannot be edited
              </span>
            </label>
            <input
              type="text"
              value={faculty.faculty_id}
              readOnly
              disabled
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
            />
          </div>

          {/* Faculty Name */}
          <div>
            <label
              htmlFor="edit-teacher-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Faculty Name <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-teacher-name"
              type="text"
              name="teacher_name"
              value={formData.teacher_name}
              onChange={handleChange}
              required
              placeholder="e.g. Dr. Subhasis Ghosh"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#109E62] focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          {/* Department */}
          <div>
            <label
              htmlFor="edit-department"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Department
            </label>
            <input
              id="edit-department"
              type="text"
              name="department"
              list="edit-faculty-departments"
              value={formData.department}
              onChange={handleChange}
              placeholder="Select or enter department"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#109E62] focus:ring-2 focus:ring-emerald-500/15"
            />
            <datalist id="edit-faculty-departments">
              {availableDepartments.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </div>

          {/* Designation */}
          <div>
            <label
              htmlFor="edit-designation"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Designation
            </label>
            <input
              id="edit-designation"
              type="text"
              name="designation"
              list="edit-faculty-designations"
              value={formData.designation}
              onChange={handleChange}
              placeholder="e.g. Assistant Professor"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#109E62] focus:ring-2 focus:ring-emerald-500/15"
            />
            <datalist id="edit-faculty-designations">
              {DESIGNATION_OPTIONS.map((role) => (
                <option key={role} value={role} />
              ))}
            </datalist>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="edit-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="edit-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="faculty@bbcollege.ac.in"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#109E62] focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="edit-phone-number"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Phone Number
            </label>
            <input
              id="edit-phone-number"
              type="text"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              placeholder="e.g. 9876543210"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#109E62] focus:ring-2 focus:ring-emerald-500/15"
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
              className="px-4 py-2 text-xs font-semibold text-white bg-[#109E62] hover:bg-emerald-700 disabled:opacity-60 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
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