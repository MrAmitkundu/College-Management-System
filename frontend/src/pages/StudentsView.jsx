<<<<<<< HEAD
import React, { useState } from 'react';
=======
import React, { useState, useEffect, useMemo } from 'react';
>>>>>>> origin/amit
import { Filter, Plus } from 'lucide-react';

import StudentFilterBar from '../components/students/StudentFilterBar';
import StudentTable from '../components/students/StudentTable';
import AddStudentModal from '../components/students/AddStudentModal';

<<<<<<< HEAD
import useFetchData from "../hooks/useFetchData";


// Django API endpoint
const API_URL = 'http://127.0.0.1:8000/api/student/';
const DEPARTMENTS_API_URL = 'http://127.0.0.1:8000/api/departments/';

export default function StudentsView() {

  const {
    data: students,
    loading,
    error,
    refetch: fetchStudents
  } = useFetchData(API_URL);

  // Existing UI states
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
=======
import useFetchData from '../hooks/useFetchData';

const API_URL = 'http://127.0.0.1:8000/api/student/';
const DEPARTMENTS_API_URL = 'http://127.0.0.1:8000/api/departments/';

export default function StudentsView({ currentUser }) {
  const isFaculty = currentUser?.role === 'faculty';
  const facultyDepartment = isFaculty
    ? (currentUser?.profile?.department || '').trim()
    : '';

  const studentFetchUrl = useMemo(() => {
    if (isFaculty && facultyDepartment) {
      return `${API_URL}?department=${encodeURIComponent(facultyDepartment)}`;
    }
    return API_URL;
  }, [isFaculty, facultyDepartment]);

  const {
    data: students = [],
    loading,
    error,
    refetch: fetchStudents,
  } = useFetchData(studentFetchUrl);

  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState(
    isFaculty && facultyDepartment ? facultyDepartment : 'All'
  );
>>>>>>> origin/amit
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);

<<<<<<< HEAD
  // Department choices are loaded from distinct department values in the database.
  React.useEffect(() => {
=======
  useEffect(() => {
    if (isFaculty && facultyDepartment) {
      setSelectedDept(facultyDepartment);
      setDepartmentOptions([facultyDepartment]);
      return;
    }

>>>>>>> origin/amit
    fetch(DEPARTMENTS_API_URL)
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load departments');
        return response.json();
      })
      .then((data) => setDepartmentOptions(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Department API error:', err));
<<<<<<< HEAD
  }, []);

  const departments = ['All', ...departmentOptions];

  // Search and department filtering
=======
  }, [isFaculty, facultyDepartment]);

  const departments =
    isFaculty && facultyDepartment
      ? [facultyDepartment]
      : ['All', ...departmentOptions];

  // Search, department, and status filtering
>>>>>>> origin/amit
  const filteredStudents = students.filter((stu) => {
    const search = searchQuery.toLowerCase();

    const matchesSearch =
      String(stu.student_name || '')
        .toLowerCase()
        .includes(search) ||
      String(stu.student_id || '')
        .toLowerCase()
        .includes(search);

<<<<<<< HEAD
    const matchesDept =
      selectedDept === 'All' || stu.department === selectedDept;
=======
    const activeDeptFilter =
      isFaculty && facultyDepartment ? facultyDepartment : selectedDept;

    const matchesDept =
      activeDeptFilter === 'All' ||
      String(stu.department || '').toLowerCase() ===
        activeDeptFilter.toLowerCase();

>>>>>>> origin/amit
    const matchesStatus =
      selectedStatus === 'All' || stu.status === selectedStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

<<<<<<< HEAD
  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDept('All');
=======
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDept(
      isFaculty && facultyDepartment ? facultyDepartment : 'All'
    );
>>>>>>> origin/amit
    setSelectedStatus('All');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
<<<<<<< HEAD
    selectedDept !== 'All' ||
    selectedStatus !== 'All';

  // Create a student in MySQL through Django. The backend forces Pending Fee status.
  const handleAddStudent = async (studentData) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.detail || Object.entries(data || {})
        .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
        .join(' | ');
=======
    (!isFaculty && selectedDept !== 'All') ||
    selectedStatus !== 'All';

  const handleAddStudent = async (studentData) => {
    const payload =
      isFaculty && facultyDepartment
        ? { ...studentData, department: facultyDepartment }
        : studentData;

    const postUrl =
      isFaculty && facultyDepartment
        ? `${API_URL}?department=${encodeURIComponent(facultyDepartment)}`
        : API_URL;

    const response = await fetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        data?.detail ||
        Object.entries(data || {})
          .map(
            ([field, errors]) =>
              `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
          )
          .join(' | ');
>>>>>>> origin/amit
      throw new Error(message || 'Failed to add student.');
    }
    await fetchStudents();
    return data;
  };

<<<<<<< HEAD
  // Save edited student details
  const handleSaveStudent = async (studentId, formData) => {
    const res = await fetch(`${API_URL}${encodeURIComponent(studentId)}/edit/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.detail || JSON.stringify(data) || 'Failed to update student');
=======
  const handleSaveStudent = async (studentId, formData) => {
    const payload =
      isFaculty && facultyDepartment
        ? { ...formData, department: facultyDepartment }
        : formData;

    const res = await fetch(
      `${API_URL}${encodeURIComponent(studentId)}/edit/`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        data?.detail || JSON.stringify(data) || 'Failed to update student'
      );
>>>>>>> origin/amit
    }
    await fetchStudents();
  };

<<<<<<< HEAD
  // Promote student to next semester (status -> Pending Fee)
  const handlePromoteStudent = async (student) => {
    const res = await fetch(`${API_URL}${encodeURIComponent(student.student_id)}/promote/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
=======
  const handlePromoteStudent = async (student) => {
    const res = await fetch(
      `${API_URL}${encodeURIComponent(student.student_id)}/promote/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }
    );
>>>>>>> origin/amit
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.detail || 'Failed to promote student');
    }
    await fetchStudents();
  };

<<<<<<< HEAD
  // Verify transaction ID and approve pending fee
  const handleApproveFee = async (student, transactionId) => {
    const res = await fetch(`${API_URL}${encodeURIComponent(student.student_id)}/approve-fee/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transaction_id: transactionId }),
    });
=======
  const handleApproveFee = async (student, transactionId) => {
    const res = await fetch(
      `${API_URL}${encodeURIComponent(student.student_id)}/approve-fee/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction_id: transactionId }),
      }
    );
>>>>>>> origin/amit
    const data = await res.json();
    if (data?.ok) {
      await fetchStudents();
    }
    return data;
  };

<<<<<<< HEAD
  // Revert student back to previous semester and set status Active
  const handleRevertPromotion = async (student) => {
    const res = await fetch(`${API_URL}${encodeURIComponent(student.student_id)}/revert-semester/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
=======
  const handleRevertPromotion = async (student) => {
    const res = await fetch(
      `${API_URL}${encodeURIComponent(student.student_id)}/revert-semester/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }
    );
>>>>>>> origin/amit
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.detail || 'Failed to revert semester');
    }
    await fetchStudents();
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
<<<<<<< HEAD

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Students Directory
          </h2>

          <p className="text-xs text-slate-500 mt-0.5">
            Total No of students :  {filteredStudents.length}
=======
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-800">
              Students Directory
            </h2>
            {isFaculty && facultyDepartment && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#1464F6] border border-blue-200">
                {facultyDepartment} Department
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-0.5">
            Total No of students : {filteredStudents.length}
>>>>>>> origin/amit
          </p>
        </div>

        <div className="flex items-center gap-3">
<<<<<<< HEAD
          {/* Filter button */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer ${showFilters || hasActiveFilters
              ? 'bg-blue-50 text-[#1464F6] border border-blue-200'
              : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
              }`}
=======
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer ${
              showFilters || hasActiveFilters
                ? 'bg-blue-50 text-[#1464F6] border border-blue-200'
                : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
            }`}
>>>>>>> origin/amit
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>

<<<<<<< HEAD
          {/* Refresh API */}
=======
>>>>>>> origin/amit
          <button
            type="button"
            onClick={fetchStudents}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>

<<<<<<< HEAD
          {/* Add student modal */}
=======
>>>>>>> origin/amit
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1464F6] hover:bg-blue-700 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Student
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <StudentFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedDept={selectedDept}
          setSelectedDept={setSelectedDept}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          departments={departments}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
<<<<<<< HEAD
=======
          lockDepartment={isFaculty && Boolean(facultyDepartment)}
>>>>>>> origin/amit
        />
      )}

      {/* Student table */}
      <StudentTable
        students={filteredStudents}
        loading={loading}
        error={error}
        onResetFilters={resetFilters}
        onSaveStudent={handleSaveStudent}
        onPromoteStudent={handlePromoteStudent}
        onApproveFee={handleApproveFee}
        onRevertPromotion={handleRevertPromotion}
      />

      {/* Add student modal */}
      <AddStudentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        departments={departmentOptions}
<<<<<<< HEAD
=======
        lockedDepartment={isFaculty ? facultyDepartment : ''}
>>>>>>> origin/amit
        onAddStudent={handleAddStudent}
      />
    </div>
  );
}