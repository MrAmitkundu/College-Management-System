import React, { useState, useEffect, useMemo } from 'react';
import { X, Search, UserCheck } from 'lucide-react';

export default function PlacementProfileModal({
  isOpen,
  onClose,
  onSubmit,
  editingProfileId,
  profileForm,
  setProfileForm,
  students,
  profilesList,
}) {
  const [studentQuery, setStudentQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStudentQuery('');
      setShowDropdown(false);
      return;
    }

    if (profileForm.student) {
      const matched = students.find(
        (s) => s.student_id.toLowerCase() === String(profileForm.student).toLowerCase()
      );
      setStudentQuery(
        matched
          ? `${matched.student_name} (${matched.student_id})`
          : profileForm.student
      );
    } else {
      setStudentQuery('');
    }
  }, [isOpen, profileForm.student, students]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students.slice(0, 15);
    return students
      .filter(
        (s) =>
          (s.student_id || '').toLowerCase().includes(q) ||
          (s.student_name || '').toLowerCase().includes(q) ||
          (s.department || '').toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [students, studentQuery]);

  if (!isOpen) return null;

  const handleSelectStudent = (stu) => {
    setStudentQuery(`${stu.student_name} (${stu.student_id})`);
    setShowDropdown(false);

    // Pre-populate if student already has a placement profile
    const existing = (profilesList || []).find(
      (p) => String(p.student).toLowerCase() === String(stu.student_id).toLowerCase()
    );

    if (existing) {
      setProfileForm({
        student: stu.student_id,
        projects_count: existing.projects_count ?? 0,
        workshops_certifications_count: existing.workshops_certifications_count ?? 0,
        aptitude_test_score: existing.aptitude_test_score ?? '',
        extracurricular_count: existing.extracurricular_count ?? 0,
        placement_training: existing.placement_training || 'No',
      });
    } else {
      setProfileForm((prev) => ({
        ...prev,
        student: stu.student_id,
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingProfileId ? 'Edit Placement Profile' : 'Add Placement Profile'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {/* Student Search Selector */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Student *
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                disabled={Boolean(editingProfileId)}
                placeholder="Type student name or ID..."
                value={studentQuery}
                onFocus={() => !editingProfileId && setShowDropdown(true)}
                onChange={(e) => {
                  setStudentQuery(e.target.value);
                  setShowDropdown(true);
                  if (!editingProfileId) {
                    setProfileForm((prev) => ({ ...prev, student: '' }));
                  }
                }}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF] disabled:bg-slate-100 disabled:text-slate-600"
              />
            </div>

            {showDropdown && !editingProfileId && (
              <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg">
                {filteredStudents.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500">
                    No matching students found
                  </div>
                ) : (
                  filteredStudents.map((stu) => (
                    <button
                      key={stu.student_id}
                      type="button"
                      onClick={() => handleSelectStudent(stu)}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center justify-between border-b border-slate-50 last:border-0 cursor-pointer"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {stu.student_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {stu.student_id} • {stu.department} ({stu.semester})
                        </p>
                      </div>
                      {profileForm.student === stu.student_id && (
                        <UserCheck className="w-4 h-4 text-[#1A6DFF]" />
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Projects Completed *
              </label>
              <input
                type="number"
                min="0"
                required
                value={profileForm.projects_count}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    projects_count: e.target.value === '' ? '' : Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Workshops & Certifications *
              </label>
              <input
                type="number"
                min="0"
                required
                value={profileForm.workshops_certifications_count}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    workshops_certifications_count:
                      e.target.value === '' ? '' : Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Aptitude Test Score (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Optional (e.g. 78.50)"
                value={profileForm.aptitude_test_score}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    aptitude_test_score: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Extracurricular Activities *
              </label>
              <input
                type="number"
                min="0"
                required
                value={profileForm.extracurricular_count}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    extracurricular_count:
                      e.target.value === '' ? '' : Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Placement Training Status *
            </label>
            <select
              value={profileForm.placement_training}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  placement_training: e.target.value,
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!profileForm.student}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#1A6DFF] hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-sm transition cursor-pointer"
            >
              {editingProfileId ? 'Save Changes' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}