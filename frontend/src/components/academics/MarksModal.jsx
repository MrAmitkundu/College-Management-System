import React, { useMemo } from 'react';
import { Award, CheckCircle2, X, AlertCircle } from 'lucide-react';
import StudentSearchSelect from './StudentSearchSelect';

// Helper to extract numeric semester (e.g., 2, "2", "2nd" -> 2)
function parseSemesterNumber(semVal) {
  if (semVal === null || semVal === undefined) return null;
  const match = String(semVal).match(/\d+/);
  return match ? Number(match[0]) : null;
}

export default function MarksModal({
  isOpen,
  onClose,
  onSubmit,
  editingMarkId,
  markForm,
  setMarkForm,
  students,
  semesters,
  subjects,
  marksList = [],
}) {
  // Find the currently selected student object
  const selectedStudent = useMemo(() => {
    if (!markForm.student) return null;
    return students.find((s) => String(s.student_id) === String(markForm.student)) || null;
  }, [students, markForm.student]);

<<<<<<< HEAD
  // Rule 1: Only allow semesters <= student's current semester
  const eligibleSemesters = useMemo(() => {
    if (!selectedStudent) return semesters;
    const currentSemNum = parseSemesterNumber(
      selectedStudent.semester_number ?? selectedStudent.semester
    );
    if (!currentSemNum) return semesters;
    return semesters.filter((sem) => Number(sem.semester_number) <= currentSemNum);
  }, [semesters, selectedStudent]);

  // Filter subjects by selected semester (and student department if available on subject)
  const modalFilteredSubjects = useMemo(() => {
    if (!markForm.semester) return [];
    return subjects.filter((s) => {
      const semMatch = String(s.semester) === String(markForm.semester);
      if (!semMatch) return false;
      if (selectedStudent?.department && s.department) {
        return String(s.department) === String(selectedStudent.department);
      }
      return true;
    });
  }, [subjects, markForm.semester, selectedStudent]);

  // Rule 2: Track subject IDs that already have marks recorded for this student
=======
  // Rule 1: Allow all declared semesters from student's admission semester up to current semester
  // (e.g., for a Sem 3 student admitted in Sem 1: Sem 1 (2025-2026), Sem 2 (2025-2026), Sem 3 (2026-2027))
  const eligibleSemesters = useMemo(() => {
    if (!selectedStudent) return semesters;

    const currentSemNum = parseSemesterNumber(
      selectedStudent.semester_number ?? selectedStudent.semester
    );
    const admissionSemNum =
      parseSemesterNumber(selectedStudent.admision_sem_number ?? selectedStudent.admision_sem) || 1;

    return semesters
      .filter((sem) => {
        const semNum = Number(sem.semester_number);
        if (!semNum) return false;
        if (currentSemNum && (semNum < admissionSemNum || semNum > currentSemNum)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const semDiff = Number(a.semester_number) - Number(b.semester_number);
        if (semDiff !== 0) return semDiff;
        return String(a.academic_year || '').localeCompare(String(b.academic_year || ''));
      });
  }, [semesters, selectedStudent]);

  // Find the selected semester object so we can match both semester_id and semester_number
  const selectedSemesterObj = useMemo(() => {
    if (!markForm.semester) return null;
    return (
      semesters.find(
        (sem) =>
          String(sem.semester_id) === String(markForm.semester) ||
          String(sem.id) === String(markForm.semester)
      ) || null
    );
  }, [semesters, markForm.semester]);

  // Rule 2: Filter subjects by selected semester AND student's exact department
  const modalFilteredSubjects = useMemo(() => {
    if (!markForm.semester || !selectedStudent) return [];

    const studentDept = String(selectedStudent.department || '').trim().toLowerCase();
    const targetSemNum =
      selectedSemesterObj?.semester_number ?? parseSemesterNumber(markForm.semester);

    return subjects.filter((s) => {
      const subjectDept = String(s.department_name ?? s.department ?? '')
        .trim()
        .toLowerCase();
      if (!studentDept || subjectDept !== studentDept) return false;

      const subSemId = s.semester_id ?? s.semester;
      const idMatch = subSemId !== undefined && String(subSemId) === String(markForm.semester);

      const subSemNum =
        s.semester_number ??
        parseSemesterNumber(s.semester_name ?? s.semester_label ?? s.semester);
      const numMatch =
        targetSemNum !== null && subSemNum !== null && Number(subSemNum) === Number(targetSemNum);

      return idMatch || numMatch;
    });
  }, [subjects, markForm.semester, selectedStudent, selectedSemesterObj]);

  // Rule 3: Track subject IDs that already have marks recorded for this student
>>>>>>> origin/amit
  const gradedSubjectIds = useMemo(() => {
    if (!markForm.student) return new Set();
    const ids = marksList
      .filter(
        (m) =>
          String(m.student) === String(markForm.student) &&
          String(m.marks_id) !== String(editingMarkId)
      )
      .map((m) => String(m.subject));
    return new Set(ids);
  }, [marksList, markForm.student, editingMarkId]);

  const isDuplicateSubject =
    !editingMarkId &&
    Boolean(markForm.student) &&
    Boolean(markForm.subject) &&
    gradedSubjectIds.has(String(markForm.subject));

  const handleStudentChange = (studentId) => {
    setMarkForm({
      ...markForm,
      student: studentId,
      semester: '',
      subject: '',
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isDuplicateSubject) {
      alert('Marks for this subject have already been added for the selected student.');
      return;
    }
    onSubmit(e);
  };

  if (!isOpen) return null;

  const studentCurrentSem = selectedStudent
    ? parseSemesterNumber(selectedStudent.semester_number ?? selectedStudent.semester)
    : null;
<<<<<<< HEAD
=======
  const studentAdmissionSem = selectedStudent
    ? parseSemesterNumber(selectedStudent.admision_sem_number ?? selectedStudent.admision_sem) || 1
    : 1;
>>>>>>> origin/amit

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#1A6DFF]" />
            {editingMarkId ? 'Edit Student Marks' : 'Add Student Marks'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Student</label>
            <StudentSearchSelect
              required
              disabled={Boolean(editingMarkId)}
              students={students}
              value={markForm.student}
              onChange={handleStudentChange}
            />
            {selectedStudent && studentCurrentSem && (
              <p className="text-xs text-slate-500 mt-1">
<<<<<<< HEAD
                Current Semester: <strong className="text-slate-700">Sem {studentCurrentSem}</strong>{' '}
                (Only Sem 1{studentCurrentSem > 1 ? ` to Sem ${studentCurrentSem}` : ''} allowed)
=======
                Department: <strong className="text-slate-700">{selectedStudent.department}</strong>{' '}
                • Current Semester: <strong className="text-slate-700">Sem {studentCurrentSem}</strong>{' '}
                (Sem {studentAdmissionSem}
                {studentCurrentSem > studentAdmissionSem ? ` to Sem ${studentCurrentSem}` : ''} allowed)
>>>>>>> origin/amit
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
              <select
                required
                disabled={Boolean(editingMarkId) || !markForm.student}
                value={markForm.semester}
                onChange={(e) =>
                  setMarkForm({ ...markForm, semester: e.target.value, subject: '' })
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="">
                  {markForm.student ? 'Select Semester' : 'Select student first'}
                </option>
                {eligibleSemesters.map((sem) => (
                  <option key={sem.semester_id} value={sem.semester_id}>
                    Sem {sem.semester_number} ({sem.academic_year})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
              <select
                required
                disabled={Boolean(editingMarkId) || !markForm.semester}
                value={markForm.subject}
                onChange={(e) => setMarkForm({ ...markForm, subject: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="">
                  {markForm.semester ? 'Select Subject' : 'Select semester first'}
                </option>
                {modalFilteredSubjects.map((sub) => {
                  const alreadyGraded = gradedSubjectIds.has(String(sub.subject_id));
                  return (
                    <option
                      key={sub.subject_id}
                      value={sub.subject_id}
                      disabled={alreadyGraded}
                    >
                      {sub.subject_code} - {sub.subject_name}
                      {alreadyGraded ? ' (Already Added)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {isDuplicateSubject && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Marks for this subject already exist for this student. Use Edit in the table instead.
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Internal</label>
              <input
                type="number"
                step="0.01"
                value={markForm.internal_marks}
                onChange={(e) => setMarkForm({ ...markForm, internal_marks: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">External</label>
              <input
                type="number"
                step="0.01"
                value={markForm.external_marks}
                onChange={(e) => setMarkForm({ ...markForm, external_marks: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Practical</label>
              <input
                type="number"
                step="0.01"
                value={markForm.practical_marks}
                onChange={(e) => setMarkForm({ ...markForm, practical_marks: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Max Marks</label>
              <input
                type="number"
                step="0.01"
                value={markForm.maximum_marks}
                onChange={(e) => setMarkForm({ ...markForm, maximum_marks: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isDuplicateSubject}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#1A6DFF] text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Marks
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}