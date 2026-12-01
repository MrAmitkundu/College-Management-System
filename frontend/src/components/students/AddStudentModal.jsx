import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  student_name: '',
  guardian_name: '',
  date_of_birth: '',
  phone_number: '',
  email: '',
  blood_group: '',
  department: '',
  semester: '1st',
<<<<<<< HEAD
};

const inputClass =
  'w-full px-3.5 py-2.5 bg-[#F4F7FE] border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed';
const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

export default function AddStudentModal({ isOpen, onClose, onAddStudent, departments = [] }) {
=======
  gender: '',
  parent_education: '',
  internet_access: 'Yes',
  hostel_resident: 0,
  commute_time_mins: '',
  self_study_hours_weekly: '',
  tutoring: 'No',
  sports: 'No',
  ssc_marks: '',
  hsc_marks: '',
};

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
const labelClass = 'block text-[11px] sm:text-xs font-semibold text-slate-700 mb-0.5 sm:mb-1';

function ToggleSwitch({ label, checked, onChange, activeText, inactiveText }) {
  return (
    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-[#F4F7FE] border border-slate-200 rounded-lg">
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
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
          checked ? 'bg-[#1464F6]' : 'bg-slate-300'
        }`}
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
>>>>>>> origin/amit

export default function AddStudentModal({
  isOpen,
  onClose,
  onAddStudent,
  departments = [],
  lockedDepartment = '',
}) {
>>>>>>> origin/amit
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData((current) => ({
        ...INITIAL_FORM,
<<<<<<< HEAD
        department: current.department || departments[0] || '',
      }));
      setErrorMessage('');
    }
  }, [isOpen, departments]);
=======
        department:
          lockedDepartment || current.department || departments[0] || '',
      }));
      setErrorMessage('');
    }
  }, [isOpen, departments, lockedDepartment]);
>>>>>>> origin/amit

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSaving(true);

    try {
      await onAddStudent({
        ...formData,
<<<<<<< HEAD
=======
        department: lockedDepartment || formData.department,
>>>>>>> origin/amit
        student_name: formData.student_name.trim(),
        guardian_name: formData.guardian_name.trim(),
        phone_number: formData.phone_number.trim(),
        email: formData.email.trim(),
        blood_group: formData.blood_group.trim(),
        date_of_birth: formData.date_of_birth || null,
<<<<<<< HEAD
=======
        gender: formData.gender || null,
        parent_education: formData.parent_education || null,
        internet_access: formData.internet_access,
        hostel_resident: formData.hostel_resident ? 1 : 0,
        commute_time_mins:
          formData.commute_time_mins === ''
            ? null
            : Number(formData.commute_time_mins),
        self_study_hours_weekly:
          formData.self_study_hours_weekly === ''
            ? null
            : Number(formData.self_study_hours_weekly),
        tutoring: formData.tutoring,
        sports: formData.sports,
        ssc_marks:
          formData.ssc_marks === '' ? null : Number(formData.ssc_marks),
        hsc_marks:
          formData.hsc_marks === '' ? null : Number(formData.hsc_marks),
>>>>>>> origin/amit
      });
      setFormData(INITIAL_FORM);
      onClose();
    } catch (error) {
<<<<<<< HEAD
      setErrorMessage(error.message || 'Unable to add student. Please try again.');
=======
      setErrorMessage(
        error.message || 'Unable to add student. Please try again.'
      );
>>>>>>> origin/amit
    } finally {
      setSaving(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Add New Student</h3>
            <p className="text-xs text-slate-500 mt-1">
=======
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95dvh] flex flex-col p-3.5 sm:p-5 shadow-xl border border-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">
              Add New Student
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
>>>>>>> origin/amit
              New admissions default to 1st Semester with Pending Fee status until verified.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
<<<<<<< HEAD
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              name="student_name"
              type="text"
              required
              maxLength={100}
              autoFocus
              placeholder="Enter student's full name"
              value={formData.student_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Guardian Name</label>
              <input
                name="guardian_name"
                type="text"
                maxLength={100}
                placeholder="Enter guardian's name"
                value={formData.guardian_name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Date of Birth</label>
              <input
                name="date_of_birth"
                type="date"
                value={formData.date_of_birth}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                name="phone_number"
                type="tel"
                maxLength={15}
                placeholder="Enter phone number"
                value={formData.phone_number}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <input
                name="email"
                type="email"
                maxLength={100}
                placeholder="student@example.com"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Blood Group</label>
              <select
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select blood group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(
                  (group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>Department *</label>
              <select
                name="department"
                required
                value={lockedDepartment || formData.department}
                onChange={handleChange}
                disabled={Boolean(lockedDepartment)}
                className={inputClass}
              >
                <option value="">Select department</option>
                {(lockedDepartment ? [lockedDepartment] : departments).map(
                  (department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  )
                )}
              </select>
              {!lockedDepartment && departments.length === 0 && (
                <p className="mt-1 text-xs text-amber-600">
                  No departments found in the student records.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Admission Semester *</label>
            <select
              name="semester"
              required
              value={formData.semester}
              onChange={handleChange}
              className={inputClass}
            >
              {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(
                (semester) => (
                  <option key={semester} value={semester}>
                    {semester} Semester{' '}
                    {semester === '1st'
                      ? '(Default)'
                      : '(Lateral / Direct Entry)'}
                  </option>
                )
              )}
            </select>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs font-medium text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving || departments.length === 0} className="px-5 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
=======
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95dvh] flex flex-col p-3.5 sm:p-5 shadow-xl border border-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">
              Add New Student
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              New admissions default to 1st Semester with Pending Fee status until verified.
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
            {/* Personal & Admission Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  name="student_name"
                  type="text"
                  required
                  maxLength={100}
                  autoFocus
                  placeholder="Enter student's full name"
                  value={formData.student_name}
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
                  placeholder="Enter guardian's name"
                  value={formData.guardian_name}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Date of Birth</label>
                <input
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Parent Education</label>
                <select
                  name="parent_education"
                  value={formData.parent_education}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select parent education</option>
                  {PARENT_EDUCATION_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Blood Group</label>
                <select
                  name="blood_group"
                  value={formData.blood_group}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select blood group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(
                    (group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  name="phone_number"
                  type="tel"
                  maxLength={15}
                  placeholder="Enter phone number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  name="email"
                  type="email"
                  maxLength={100}
                  placeholder="student@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Department *</label>
                <select
                  name="department"
                  required
                  value={lockedDepartment || formData.department}
                  onChange={handleChange}
                  disabled={Boolean(lockedDepartment)}
                  className={inputClass}
                >
                  <option value="">Select department</option>
                  {(lockedDepartment ? [lockedDepartment] : departments).map(
                    (department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    )
                  )}
                </select>
                {!lockedDepartment && departments.length === 0 && (
                  <p className="mt-0.5 text-[11px] text-amber-600">
                    No departments found in records.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Admission Semester *</label>
                <select
                  name="semester"
                  required
                  value={formData.semester}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(
                    (semester) => (
                      <option key={semester} value={semester}>
                        {semester} Sem {semester === '1st' ? '(Default)' : '(Lateral)'}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>SSC Marks (%)</label>
                <input
                  name="ssc_marks"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="e.g. 85.50"
                  value={formData.ssc_marks}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>HSC Marks (%)</label>
                <input
                  name="hsc_marks"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="e.g. 88.00"
                  value={formData.hsc_marks}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Study, Commute & Toggles */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label className={labelClass}>Commute Time (Minutes)</label>
                  <input
                    name="commute_time_mins"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 30"
                    value={formData.commute_time_mins}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Self Study Hours (Weekly)</label>
                  <input
                    name="self_study_hours_weekly"
                    type="number"
                    step="0.5"
                    min="0"
                    max="168"
                    placeholder="e.g. 14.5"
                    value={formData.self_study_hours_weekly}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                <ToggleSwitch
                  label="Internet Access"
                  checked={formData.internet_access === 'Yes'}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      internet_access: val ? 'Yes' : 'No',
                    }))
                  }
                  activeText="Yes"
                  inactiveText="No"
                />

                <ToggleSwitch
                  label="Hostel Resident"
                  checked={Boolean(formData.hostel_resident)}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      hostel_resident: val ? 1 : 0,
                    }))
                  }
                  activeText="True"
                  inactiveText="False"
                />

                <ToggleSwitch
                  label="Tutoring"
                  checked={formData.tutoring === 'Yes'}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      tutoring: val ? 'Yes' : 'No',
                    }))
                  }
                  activeText="Yes"
                  inactiveText="No"
                />

                <ToggleSwitch
                  label="Sports"
                  checked={formData.sports === 'Yes'}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      sports: val ? 'Yes' : 'No',
                    }))
                  }
                  activeText="Yes"
                  inactiveText="No"
                />
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 border border-red-100 p-2 text-xs font-medium text-red-700"
              >
                {errorMessage}
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-slate-100 shrink-0">
>>>>>>> origin/amit
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
<<<<<<< HEAD
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
=======
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
>>>>>>> origin/amit
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                saving || (!lockedDepartment && departments.length === 0)
              }
<<<<<<< HEAD
              className="px-5 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
=======
              className="px-4 py-1.5 sm:px-5 sm:py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
>>>>>>> origin/amit
            >
>>>>>>> origin/amit
              {saving ? 'Saving...' : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}