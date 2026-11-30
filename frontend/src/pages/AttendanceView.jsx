import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, ShieldAlert } from 'lucide-react';

import StudentAttendanceView from '../components/attendance/StudentAttendanceView';
import TakeAttendanceForm from '../components/attendance/TakeAttendanceForm';
import FacultyAttendanceReport from '../components/attendance/FacultyAttendanceReport';

const API_BASE = 'http://127.0.0.1:8000/api';

export default function AttendanceView({ currentUser }) {
  const role = (currentUser?.role || '').toLowerCase();
  const profile = currentUser?.profile || {};
  const userId =
    role === 'student'
      ? profile.student_id || currentUser?.id || ''
      : role === 'faculty'
      ? profile.faculty_id || currentUser?.id || ''
      : '';
  const department = profile.department || currentUser?.department || '';

  const [activeTab, setActiveTab] = useState(role === 'faculty' ? 'take' : 'report');
  const [subjects, setSubjects] = useState([]);
  const [deptStudents, setDeptStudents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [summaryList, setSummaryList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sessionForm, setSessionForm] = useState({
    subject: '',
    session_date: new Date().toISOString().split('T')[0],
    lecture_number: 1,
    topic: '',
  });
  const [attendanceDraft, setAttendanceDraft] = useState({});

  const [filterSemester, setFilterSemester] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  const authQuery = `role=${encodeURIComponent(role)}&user_id=${encodeURIComponent(
    userId
  )}&department=${encodeURIComponent(department)}`;

  const loadData = async () => {
    if (role !== 'faculty' && role !== 'student') {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const summaryUrl = `${API_BASE}/attendance/summary/?${authQuery}&semester=${filterSemester}&month=${filterMonth}`;
      const summaryRes = await fetch(summaryUrl);
      const summaryData = await summaryRes.json();
      setSummaryList(Array.isArray(summaryData) ? summaryData : []);

      if (role === 'faculty') {
        const [metaRes, sessRes] = await Promise.all([
          fetch(`${API_BASE}/academics/metadata/?${authQuery}`),
          fetch(`${API_BASE}/attendance/sessions/?${authQuery}`),
        ]);
        const metaData = await metaRes.json();
        const sessData = await sessRes.json();

        const stuList = metaData.students || [];
        setSubjects(metaData.subjects || []);
        setDeptStudents(stuList);
        setSessions(Array.isArray(sessData) ? sessData : []);

        const initialDraft = {};
        stuList.forEach((s) => {
          initialDraft[s.student_id] = { attendance_status: 'Present', remarks: '' };
        });
        setAttendanceDraft(initialDraft);
      }
    } catch (err) {
      console.error('Attendance load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [role, userId, department, filterSemester, filterMonth]);

  const handleStatusChange = (studentId, statusVal) => {
    setAttendanceDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { remarks: '' }),
        attendance_status: statusVal,
      },
    }));
  };

  const handleRemarksChange = (studentId, remarksVal) => {
    setAttendanceDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { attendance_status: 'Present' }),
        remarks: remarksVal,
      },
    }));
  };

  const handleCreateSessionSubmit = async (eligibleStudents) => {
    if (!sessionForm.subject) {
      alert('Please select a subject first.');
      return;
    }

    const records = eligibleStudents.map((st) => ({
      student_id: st.student_id,
      attendance_status: attendanceDraft[st.student_id]?.attendance_status || 'Present',
      remarks: attendanceDraft[st.student_id]?.remarks || '',
    }));

    const res = await fetch(`${API_BASE}/attendance/sessions/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...sessionForm,
        role,
        user_id: userId,
        department,
        records,
      }),
    });

    if (res.ok) {
      alert('Attendance session recorded successfully!');
      setSessionForm((prev) => ({
        ...prev,
        topic: '',
        lecture_number: Number(prev.lecture_number) + 1,
      }));
      loadData();
    } else {
      const err = await res.json();
      alert(err.detail || 'Failed to save attendance session');
    }
  };

  if (role !== 'faculty' && role !== 'student') {
    return (
      <div className="bg-white rounded-2xl border border-amber-200 p-10 text-center max-w-xl mx-auto mt-10 shadow-sm">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900">Restricted Access</h2>
        <p className="text-sm text-slate-600 mt-2">
          The Attendance portal is accessible only to Faculty members (to record and review department attendance) and Students (to view their personal attendance percentage).
        </p>
      </div>
    );
  }

  if (role === 'student') {
    return <StudentAttendanceView loading={loading} myRecord={summaryList[0]} />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Department Attendance Portal ({department})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create lecture sessions, mark Present/Absent statuses, and review semester-wise overall & monthly percentages.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('take')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'take'
                ? 'bg-white text-[#1A6DFF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            Take Attendance
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'report'
                ? 'bg-white text-[#1A6DFF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            Student % Records
          </button>
        </div>
      </div>

      {activeTab === 'take' ? (
        <TakeAttendanceForm
          department={department}
          subjects={subjects}
          deptStudents={deptStudents}
          sessions={sessions}
          sessionForm={sessionForm}
          setSessionForm={setSessionForm}
          attendanceDraft={attendanceDraft}
          onStatusChange={handleStatusChange}
          onRemarksChange={handleRemarksChange}
          onSubmit={handleCreateSessionSubmit}
        />
      ) : (
        <FacultyAttendanceReport
          department={department}
          summaryList={summaryList}
          filterSemester={filterSemester}
          setFilterSemester={setFilterSemester}
          filterMonth={filterMonth}
          setFilterMonth={setFilterMonth}
        />
      )}
    </div>
  );
}