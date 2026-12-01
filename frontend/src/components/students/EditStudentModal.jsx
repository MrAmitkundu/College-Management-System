import React, { useState } from 'react';
<<<<<<< HEAD

export default function EditStudentModal({ student, onClose, onSave }) {
=======
import { X } from 'lucide-react';

const GENDER_OPTIONS = ['Male', 'Female', 'Others'];
const PARENT_EDUCATION_OPTIONS = [
  'No Formal',
  'High School',
  'Graduate',
  'Post Graduate',
  'Phd',
];

const inputClass =
  'w-full px-2.5 py-1.5 sm:px-3 sm:py-2 bg-[#F4F7FE] border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed';
const labelClass =
  'block text-[11px] sm:text-xs font-semibold text-slate-700 mb-0.5 sm:mb-1';

function ToggleSwitch({
  label,
  checked,
  onChange,
  activeText,
  inactiveText,
  disabled = false,
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 border border-slate-200 rounded-lg ${
        disabled ? 'bg-slate-100 opacity-70' : 'bg-[#F4F7FE]'
      }`}
    >
      <div className="min-w-0">
        <span className="block text-[11px] sm:text-xs font-semibold text-slate-700 truncate">
          {label}
        </span>
        <span className="block text-[10px] sm:text-[11px] font-medium text-slate-500 truncate">
          {checked ? activeText : inactiveText}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        } ${checked ? 'bg-[#1464F6]' : 'bg-slate-300'}`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function EditStudentModal({
  student,
  onClose,
  onSave,
  isStudentSelfEdit = false,
}) {
>>>>>>> origin/amit
  const [form, setForm] = useState({
    student_name: student.student_name || '',
    guardian_name: student.guardian_name || '',
    date_of_birth: student.date_of_birth || '',
    phone_number: student.phone_number || '',
    email: student.email || '',
    blood_group: student.blood_group || '',
    department: student.department || '',
<<<<<<< HEAD
=======
    gender: student.gender || '',
    parent_education: student.parent_education || '',
    internet_access:
      String(student.internet_access || '').toLowerCase() === 'yes' ? 'Yes' : 'No',
    hostel_resident: Number(student.hostel_resident) === 1 ? 1 : 0,
    commute_time_mins:
      student.commute_time_mins !== null && student.commute_time_mins !== undefined
        ? String(student.commute_time_mins)
        : '',
    self_study_hours_weekly:
      student.self_study_hours_weekly !== null &&
      student.self_study_hours_weekly !== undefined
        ? String(student.self_study_hours_weekly)
        : '',
    tutoring:
      String(student.tutoring || '').toLowerCase() === 'yes' ? 'Yes' : 'No',
    sports:
      String(student.sports || '').toLowerCase() === 'yes' ? 'Yes' : 'No',
    ssc_marks:
      student.ssc_marks !== null && student.ssc_marks !== undefined
        ? String(student.ssc_marks)
        : '',
    hsc_marks:
      student.hsc_marks !== null && student.hsc_marks !== undefined
        ? String(student.hsc_marks)
        : '',
>>>>>>> origin/amit
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
<<<<<<< HEAD
      const payload = {
        ...form,
        date_of_birth: form.date_of_birth ? form.date_of_birth : null,
      };
=======
      const payload = isStudentSelfEdit
        ? {
            commute_time_mins:
              form.commute_time_mins === ''
                ? null
                : Number(form.commute_time_mins),
            self_study_hours_weekly:
              form.self_study_hours_weekly === ''
                ? null
                : Number(form.self_study_hours_weekly),
          }
        : {
            ...form,
            date_of_birth: form.date_of_birth ? form.date_of_birth : null,
            gender: form.gender || null,
            parent_education: form.parent_education || null,
            internet_access: form.internet_access,
            hostel_resident: form.hostel_resident ? 1 : 0,
            commute_time_mins:
              form.commute_time_mins === ''
                ? null
                : Number(form.commute_time_mins),
            self_study_hours_weekly:
              form.self_study_hours_weekly === ''
                ? null
                : Number(form.self_study_hours_weekly),
            tutoring: form.tutoring,
            sports: form.sports,
            ssc_marks: form.ssc_marks === '' ? null : Number(form.ssc_marks),
            hsc_marks: form.hsc_marks === '' ? null : Number(form.hsc_marks),
          };

>>>>>>> origin/amit
      await onSave?.(student.student_id, payload);
      onClose();
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update student details.');
    } finally {
      setSaving(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">Edit Student</h3>
        <p className="mt-1 text-xs text-slate-500">
          Student ID: <span className="font-semibold">{student.student_id}</span> ·
          Semester: <span className="font-semibold">{student.semester}</span> ·
          Status: <span className="font-semibold">{student.status}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-sm">
          <div>
            <label className="block font-medium text-slate-700">Full Name</label>
            <input
              name="student_name"
              value={form.student_name}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700">Guardian Name</label>
            <input
              name="guardian_name"
              value={form.guardian_name}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700">Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Blood Group</label>
              <input
                name="blood_group"
                value={form.blood_group}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700">Phone</label>
              <input
                name="phone_number"
                value={form.phone_number}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700">Department</label>
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-red-50 p-2.5 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
=======
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4">
      <div
        className={`bg-white rounded-2xl w-full ${
          isStudentSelfEdit ? 'max-w-lg' : 'max-w-4xl'
        } max-h-[95dvh] flex flex-col p-3.5 sm:p-5 shadow-xl border border-slate-100`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">
              {isStudentSelfEdit ? 'Update Study & Commute Details' : 'Edit Student'}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Student ID: <span className="font-semibold">{student.student_id}</span> ·
              Semester: <span className="font-semibold">{student.semester}</span> ·
              Status: <span className="font-semibold">{student.status}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-2.5 sm:mt-3.5 flex flex-col min-h-0">
          <div className="space-y-2.5 sm:space-y-3 overflow-y-auto overflow-x-hidden pr-0.5">
            {!isStudentSelfEdit && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    name="student_name"
                    type="text"
                    required
                    maxLength={100}
                    value={form.student_name}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Guardian Name</label>
                  <input
                    name="guardian_name"
                    type="text"
                    maxLength={100}
                    value={form.guardian_name}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Gender</label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Parent Education</label>
                  <select
                    name="parent_education"
                    value={form.parent_education}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select parent education</option>
                    {PARENT_EDUCATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Blood Group</label>
                  <input
                    name="blood_group"
                    maxLength={5}
                    value={form.blood_group}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    name="phone_number"
                    maxLength={15}
                    value={form.phone_number}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    maxLength={100}
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Department</label>
                  <input
                    name="department"
                    maxLength={100}
                    value={form.department}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>SSC Marks (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    name="ssc_marks"
                    value={form.ssc_marks}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>HSC Marks (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    name="hsc_marks"
                    value={form.hsc_marks}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* Study, Commute & Toggles */}
            <div
              className={`${
                !isStudentSelfEdit ? 'pt-2 border-t border-slate-100' : ''
              } space-y-2`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label className={labelClass}>Commute Time (Minutes)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="commute_time_mins"
                    placeholder="e.g. 30"
                    value={form.commute_time_mins}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Self Study Hours (Weekly)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="168"
                    name="self_study_hours_weekly"
                    placeholder="e.g. 14.5"
                    value={form.self_study_hours_weekly}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              {!isStudentSelfEdit && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  <ToggleSwitch
                    label="Internet Access"
                    checked={form.internet_access === 'Yes'}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        internet_access: val ? 'Yes' : 'No',
                      }))
                    }
                    activeText="Yes"
                    inactiveText="No"
                  />

                  <ToggleSwitch
                    label="Hostel Resident"
                    checked={Boolean(form.hostel_resident)}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        hostel_resident: val ? 1 : 0,
                      }))
                    }
                    activeText="True"
                    inactiveText="False"
                  />

                  <ToggleSwitch
                    label="Tutoring"
                    checked={form.tutoring === 'Yes'}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        tutoring: val ? 'Yes' : 'No',
                      }))
                    }
                    activeText="Yes"
                    inactiveText="No"
                  />

                  <ToggleSwitch
                    label="Sports"
                    checked={form.sports === 'Yes'}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        sports: val ? 'Yes' : 'No',
                      }))
                    }
                    activeText="Yes"
                    inactiveText="No"
                  />
                </div>
              )}
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 border border-red-100 p-2 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
>>>>>>> origin/amit
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
<<<<<<< HEAD
              className="rounded-lg bg-[#1464F6] px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
=======
              className="px-4 py-1.5 sm:px-5 sm:py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
>>>>>>> origin/amit
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}