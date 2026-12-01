import React, { useState, useMemo, useEffect } from 'react';
import { Plus } from 'lucide-react';

import ExamCardGrid from '../components/examinations/ExamCardGrid';
import ScheduleExamModal from '../components/examinations/ScheduleExamModal';
<<<<<<< HEAD
=======
import EditExamModal from '../components/examinations/EditExamModal';
>>>>>>> origin/amit
import useFetchData from '../hooks/useFetchData';

const API_URL = 'http://127.0.0.1:8000/api/examination/';

<<<<<<< HEAD
function getApiError(payload, fallback) {
  if (!payload) return fallback;
  if (payload.detail) return payload.detail;
  return Object.entries(payload)
    .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
    .join(' ') || fallback;
}

export default function ExaminationsView() {
=======
function extractSemesterNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const match = String(value).match(/\d+/);
  return match ? Number(match[0]) : null;
}

function getApiError(payload, fallback) {
  if (!payload) return fallback;
  if (payload.detail) return payload.detail;
  return (
    Object.entries(payload)
      .map(
        ([field, messages]) =>
          `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
      )
      .join(' ') || fallback
  );
}

export default function ExaminationsView({ currentUser }) {
  const isStudent = currentUser?.role === 'student';
  const isFaculty = currentUser?.role === 'faculty';

  const facultyDepartment = isFaculty
    ? (currentUser?.profile?.department || '').trim()
    : '';

  const studentDepartment = isStudent
    ? (currentUser?.profile?.department || '').trim()
    : '';
  const studentSemesterNum = isStudent
    ? extractSemesterNumber(currentUser?.profile?.semester)
    : null;

  const examFetchUrl = useMemo(() => {
    const params = new URLSearchParams();

    if (isFaculty && facultyDepartment) {
      params.set('department', facultyDepartment);
    } else if (isStudent) {
      if (studentDepartment) params.set('department', studentDepartment);
      if (studentSemesterNum !== null) {
        params.set('semester', String(studentSemesterNum));
      }
    }

    const queryString = params.toString();
    return queryString ? `${API_URL}?${queryString}` : API_URL;
  }, [
    isFaculty,
    facultyDepartment,
    isStudent,
    studentDepartment,
    studentSemesterNum,
  ]);

>>>>>>> origin/amit
  const {
    data: exams = [],
    loading,
    error,
    refetch: fetchExams,
<<<<<<< HEAD
  } = useFetchData(API_URL);

  const [selectedDept, setSelectedDept] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
=======
  } = useFetchData(examFetchUrl);

  const [selectedDept, setSelectedDept] = useState(
    isFaculty && facultyDepartment
      ? facultyDepartment
      : isStudent && studentDepartment
      ? studentDepartment
      : 'All'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (isFaculty && facultyDepartment) {
      setSelectedDept(facultyDepartment);
    } else if (isStudent && studentDepartment) {
      setSelectedDept(studentDepartment);
    } else {
      setSelectedDept('All');
    }
  }, [isFaculty, facultyDepartment, isStudent, studentDepartment]);
>>>>>>> origin/amit

  // Refresh server-calculated statuses regularly so cards change from
  // Scheduled -> On Going -> Exam Finished without a manual page refresh.
  useEffect(() => {
    const intervalId = window.setInterval(() => fetchExams(), 30_000);
    return () => window.clearInterval(intervalId);
  }, [fetchExams]);

<<<<<<< HEAD
  const departments = useMemo(() => [
    'All',
    ...new Set(exams.map((exam) => exam.department).filter(Boolean)),
  ], [exams]);

  const filteredExams = useMemo(() => {
    if (selectedDept === 'All') return exams;
    return exams.filter((exam) => exam.department === selectedDept);
  }, [exams, selectedDept]);

  const handleScheduleExam = async (examData) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(examData),
=======
  const departments = useMemo(() => {
    if (isFaculty && facultyDepartment) {
      return [facultyDepartment];
    }
    if (isStudent && studentDepartment) {
      return [studentDepartment];
    }
    return [
      'All',
      ...new Set(exams.map((exam) => exam.department).filter(Boolean)),
    ];
  }, [exams, isFaculty, facultyDepartment, isStudent, studentDepartment]);

  const filteredExams = useMemo(() => {
    if (isStudent) {
      return exams.filter((exam) => {
        const matchesDept =
          !studentDepartment ||
          String(exam.department || '').toLowerCase() ===
            studentDepartment.toLowerCase();

        const examSemNum = extractSemesterNumber(exam.semester);
        const matchesSem =
          studentSemesterNum === null || examSemNum === studentSemesterNum;

        return matchesDept && matchesSem;
      });
    }

    if (isFaculty && facultyDepartment) {
      return exams.filter(
        (exam) =>
          String(exam.department || '').toLowerCase() ===
          facultyDepartment.toLowerCase()
      );
    }

    if (selectedDept === 'All') return exams;
    return exams.filter((exam) => exam.department === selectedDept);
  }, [
    exams,
    selectedDept,
    isFaculty,
    facultyDepartment,
    isStudent,
    studentDepartment,
    studentSemesterNum,
  ]);

  const handleScheduleExam = async (examData) => {
    if (isStudent) return;

    const payload =
      isFaculty && facultyDepartment
        ? { ...examData, dept: facultyDepartment, department: facultyDepartment }
        : examData;

    const postUrl =
      isFaculty && facultyDepartment
        ? `${API_URL}?department=${encodeURIComponent(facultyDepartment)}`
        : API_URL;

    const response = await fetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
>>>>>>> origin/amit
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(getApiError(result, 'Unable to save the examination.'));
    }

    await fetchExams();
<<<<<<< HEAD
    setSelectedDept('All');
  };

  const resetFilter = () => setSelectedDept('All');
=======
    setSelectedDept(
      isFaculty && facultyDepartment ? facultyDepartment : 'All'
    );
  };

  const handleEditExam = async (examId, updatedData) => {
    if (isStudent) return;

    const payload =
      isFaculty && facultyDepartment
        ? { ...updatedData, department: facultyDepartment }
        : updatedData;

    const response = await fetch(`${API_URL}${encodeURIComponent(examId)}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(getApiError(result, 'Unable to update the examination.'));
    }

    setActionError('');
    await fetchExams();
  };

  const handleDeleteExam = async (examId) => {
    if (isStudent) return;

    setActionError('');
    const response = await fetch(`${API_URL}${encodeURIComponent(examId)}/`, {
      method: 'DELETE',
    });

    if (!response.ok && response.status !== 204) {
      const result = await response.json().catch(() => ({}));
      setActionError(
        getApiError(result, 'Unable to delete the examination.')
      );
      return;
    }

    await fetchExams();
  };

  const resetFilter = () =>
    setSelectedDept(
      isFaculty && facultyDepartment
        ? facultyDepartment
        : isStudent && studentDepartment
        ? studentDepartment
        : 'All'
    );
>>>>>>> origin/amit

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
<<<<<<< HEAD
          <h2 className="text-xl font-bold text-slate-800">Examination Schedule</h2>
=======
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-800">
              Examination Schedule
            </h2>
            {isFaculty && facultyDepartment && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#1464F6] border border-blue-200">
                {facultyDepartment} Department
              </span>
            )}
            {isStudent && studentDepartment && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#1464F6] border border-blue-200">
                {studentDepartment}
                {currentUser?.profile?.semester
                  ? ` • ${currentUser.profile.semester} Sem`
                  : ''}
              </span>
            )}
          </div>
>>>>>>> origin/amit
          <p className="text-xs text-slate-500 mt-0.5">
            {loading
              ? 'Loading examination schedules...'
              : `Showing ${filteredExams.length} of ${exams.length} semester papers & hall assignments`}
          </p>
        </div>

        <div className="flex items-center gap-3">
<<<<<<< HEAD
          <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 cursor-pointer">
            {departments.map((department) => <option key={department} value={department}>{department === 'All' ? 'All Departments' : department}</option>)}
          </select>

          <button type="button" onClick={() => setIsModalOpen(true)} className="px-4 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer">
            <Plus className="w-4 h-4" />
            Schedule Exam
          </button>
        </div>
      </div>

=======
          {isStudent ? (
            <span className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl border border-slate-200/80">
              {studentDepartment || 'My Department'}
              {studentSemesterNum !== null ? ` • Sem ${studentSemesterNum}` : ''}
            </span>
          ) : isFaculty && facultyDepartment ? (
            <span className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl border border-slate-200/80">
              Dept: {facultyDepartment}
            </span>
          ) : (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 cursor-pointer"
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department === 'All' ? 'All Departments' : department}
                </option>
              ))}
            </select>
          )}

          {!isStudent && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Schedule Exam
            </button>
          )}
        </div>
      </div>

      {actionError && !isStudent && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600 flex items-center justify-between gap-3">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="text-red-700 font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

>>>>>>> origin/amit
      <ExamCardGrid
        exams={filteredExams}
        loading={loading}
        error={error}
<<<<<<< HEAD
        onResetFilter={resetFilter}
        onRetry={fetchExams}
      />

      <ScheduleExamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onScheduleExam={handleScheduleExam}
      />
    </div>
  );
}
=======
        onResetFilter={!isStudent && !isFaculty ? resetFilter : undefined}
        onRetry={fetchExams}
        onEditExam={!isStudent ? (exam) => setEditingExam(exam) : undefined}
        onDeleteExam={!isStudent ? handleDeleteExam : undefined}
      />

      {!isStudent && (
        <>
          <ScheduleExamModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onScheduleExam={handleScheduleExam}
            lockedDepartment={isFaculty ? facultyDepartment : ''}
          />

          <EditExamModal
            isOpen={Boolean(editingExam)}
            exam={editingExam}
            departments={departments}
            lockedDepartment={isFaculty ? facultyDepartment : ''}
            onClose={() => setEditingExam(null)}
            onEditExam={handleEditExam}
          />
        </>
      )}
    </div>
  );
}
>>>>>>> origin/amit
