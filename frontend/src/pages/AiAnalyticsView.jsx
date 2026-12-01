<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { Search, UserCheck, Building2, Sparkles } from 'lucide-react';
import {
    MOCK_STUDENTS,
    getCollegeAiSummary,
    getStudentAiAnalytics
} from '../services/aiAnalyticsService';
=======
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  UserCheck,
  Building2,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { getCollegeAiSummary, getStudentAiAnalytics, getStudentsForAnalytics } from '../services/aiAnalyticsService';
>>>>>>> origin/amit
import CollegeOverviewCards from '../components/ai/CollegeOverviewCards';
import PlacementPredictor from '../components/ai/PlacementPredictor';
import AttendancePredictor from '../components/ai/AttendancePredictor';
import MarksPredictor from '../components/ai/MarksPredictor';

<<<<<<< HEAD
export default function AiAnalyticsView() {
    const [collegeData, setCollegeData] = useState(null);
    const [selectedStudentId, setSelectedStudentId] = useState(MOCK_STUDENTS[0].id);
    const [studentAnalytics, setStudentAnalytics] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('college'); // 'college' | 'student'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            const summary = await getCollegeAiSummary();
            const student = await getStudentAiAnalytics(selectedStudentId);
            setCollegeData(summary);
            setStudentAnalytics(student);
            setLoading(false);
        };
        fetchInitialData();
    }, []);

    useEffect(() => {
        const fetchStudent = async () => {
            const student = await getStudentAiAnalytics(selectedStudentId);
            setStudentAnalytics(student);
        };
        if (selectedStudentId) fetchStudent();
    }, [selectedStudentId]);

    const filteredStudents = MOCK_STUDENTS.filter(
        (s) =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center text-xs font-medium text-slate-500">
                Loading AI & ML Predictive Models...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Main Container matching ExaminationsView */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                {/* Header & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h2 className="text-xl font-bold text-slate-800">AI & ML Predictive Analytics</h2>
                            <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70 rounded-lg flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Simulated Data
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            College-wide forecasts & individual student placement, attendance, and marks predictions
                        </p>
                    </div>

                    {/* View Switcher Pills matching your UI controls */}
                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setActiveTab('college')}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer ${activeTab === 'college'
                                        ? 'bg-[#1464F6] text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-800'
                                    }`}
                            >
                                <Building2 className="w-3.5 h-3.5" /> Whole College
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('student')}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer ${activeTab === 'student'
                                        ? 'bg-[#1464F6] text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-800'
                                    }`}
                            >
                                <UserCheck className="w-3.5 h-3.5" /> Individual Student
                            </button>
                        </div>
                    </div>
                </div>

                {/* TAB 1: WHOLE COLLEGE ANALYTICS */}
                {activeTab === 'college' && <CollegeOverviewCards data={collegeData} />}

                {/* TAB 2: INDIVIDUAL STUDENT CURRENT ANALYTICS */}
                {activeTab === 'student' && (
                    <div className="space-y-6">
                        {/* Student Filter Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-100">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Student Analytics Lookup</h3>
                                <p className="text-xs text-slate-500">
                                    Search by Roll ID or Name to inspect live ML predictions
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        placeholder="Search ID or Name..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-8 pr-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6]"
                                    />
                                </div>

                                <select
                                    value={selectedStudentId}
                                    onChange={(e) => setSelectedStudentId(e.target.value)}
                                    className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl focus:outline-none cursor-pointer"
                                >
                                    {filteredStudents.map((stu) => (
                                        <option key={stu.id} value={stu.id}>
                                            {stu.id} — {stu.name} ({stu.department}, Sem {stu.semester})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Selected Student Summary Strip */}
                        {studentAnalytics && (
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 p-4 rounded-xl bg-[#F4F7FE] border border-blue-100/80">
                                <div>
                                    <span className="text-[11px] font-medium text-slate-500 block">Student Name</span>
                                    <span className="text-sm font-bold text-slate-800">{studentAnalytics.name}</span>
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-500 block">Department / Sem</span>
                                    <span className="text-sm font-semibold text-slate-800">
                                        {studentAnalytics.department} • Sem {studentAnalytics.semester}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-500 block">Coding Score</span>
                                    <span className="text-sm font-semibold text-slate-800">
                                        {studentAnalytics.codingScore}/100
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-500 block">Internships</span>
                                    <span className="text-sm font-semibold text-slate-800">
                                        {studentAnalytics.internships} Completed
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-500 block">Active Backlogs</span>
                                    <span
                                        className={`text-sm font-bold \${
                      studentAnalytics.backlogs > 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                                    >
                                        {studentAnalytics.backlogs}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* 3 Prediction Cards Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                            <PlacementPredictor student={studentAnalytics} />
                            <AttendancePredictor student={studentAnalytics} />
                            <MarksPredictor student={studentAnalytics} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
=======
export default function AiAnalyticsView({ currentUser }) {
  const isStudent = currentUser?.role === 'student';
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(
    currentUser?.id || currentUser?.profile?.student_id || ''
  );
  const [studentAnalytics, setStudentAnalytics] = useState(null);
  const [collegeData, setCollegeData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(isStudent ? 'student' : 'college');
  const [loading, setLoading] = useState(true);
  const [studentLoading, setStudentLoading] = useState(false);
  const [error, setError] = useState('');
  const [studentError, setStudentError] = useState('');

  const loadInitialData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const studentList = await getStudentsForAnalytics(currentUser, signal);
      setStudents(studentList);
      const initialId = isStudent
        ? (currentUser?.profile?.student_id || currentUser?.id)
        : (studentList[0]?.id || '');
      if (initialId) setSelectedStudentId(initialId);

      if (!isStudent) {
        try {
          const summary = await getCollegeAiSummary(signal);
          setCollegeData(summary);
        } catch (summaryError) {
          setCollegeData(null);
          setError(summaryError.message || 'Unable to load college AI summary.');
        }
      }
    } catch (loadError) {
      if (loadError.name !== 'AbortError') {
        setError(loadError.message || 'Unable to load AI analytics.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [currentUser, isStudent]);

  useEffect(() => {
    const controller = new AbortController();
    loadInitialData(controller.signal);
    return () => controller.abort();
  }, [loadInitialData]);

  useEffect(() => {
    if (!selectedStudentId) {
      setStudentAnalytics(null);
      return undefined;
    }
    const controller = new AbortController();
    setStudentLoading(true);
    setStudentError('');
    getStudentAiAnalytics(selectedStudentId, controller.signal)
      .then(setStudentAnalytics)
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setStudentAnalytics(null);
          setStudentError(fetchError.message || 'Unable to load student prediction.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setStudentLoading(false);
      });
    return () => controller.abort();
  }, [selectedStudentId]);

  const filteredStudents = useMemo(
    () =>
      students.filter((student) =>
        `${student.name} ${student.id} ${student.department}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ),
    [students, searchQuery]
  );

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#1464F6]" />
        <p className="text-xs font-medium text-slate-500 mt-3">
          Loading AI & ML analytics from the college server...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-slate-800">AI & ML Predictive Analytics</h2>
              <span className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Live ML Models
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Real-time placement, attendance, and academic performance insights computed from student records
            </p>
          </div>

          {!isStudent && (
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('college')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors ${
                  activeTab === 'college'
                    ? 'bg-[#1464F6] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" /> Whole Department
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('student')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors ${
                  activeTab === 'student'
                    ? 'bg-[#1464F6] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" /> Individual Student
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="text-xs">{error}</p>
            <button type="button" onClick={() => loadInitialData()} className="ml-auto text-xs font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {!isStudent && activeTab === 'college' && (
          collegeData ? (
            <CollegeOverviewCards data={collegeData} />
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              College summary is unavailable. Check that the backend is running and the ML model files have been trained.
            </div>
          )
        )}

        {(isStudent || activeTab === 'student') && (
          <div className="space-y-5">
            {!isStudent && (
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Student Analytics Lookup</h3>
                  <p className="text-xs text-slate-500">Search by student ID, name, or department</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      className="pl-8 pr-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6]"
                    />
                  </div>
                  <select
                    value={selectedStudentId}
                    onChange={(event) => setSelectedStudentId(event.target.value)}
                    className="max-w-full px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none cursor-pointer"
                  >
                    <option value="">Select student</option>
                    {filteredStudents.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.id} — {student.name} ({student.department}, {student.semester})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {isStudent && (
              <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100">
                <p className="text-sm font-bold text-slate-800">My AI Career & Academic Insights</p>
                <p className="text-xs text-slate-600 mt-1">
                  Personalized predictions and simulated improvement actions generated from your academic, attendance, and placement profile.
                </p>
              </div>
            )}

            {studentError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="text-xs">{studentError}</p>
                <button type="button" onClick={() => setSelectedStudentId((value) => `${value}`)} className="ml-auto">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            )}

            {studentLoading && (
              <div className="p-8 text-center text-xs text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1464F6]" />
                Running student prediction models...
              </div>
            )}

            {!studentLoading && studentAnalytics && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#F4F7FE] border border-blue-100/80">
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block">Student</span>
                    <span className="text-sm font-bold text-slate-800">{studentAnalytics.name}</span>
                    <span className="text-[10px] text-slate-500 block">{studentAnalytics.studentId}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block">Department / Semester</span>
                    <span className="text-sm font-semibold text-slate-800">
                      {studentAnalytics.department} • {studentAnalytics.semester}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block">Internships / Projects</span>
                    <span className="text-sm font-semibold text-slate-800">
                      {studentAnalytics.internships} Internships • {studentAnalytics.profileSnapshot?.projects ?? 0} Projects
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block">Readiness Tier</span>
                    <span className="text-sm font-bold text-[#1464F6]">{studentAnalytics.placementTier}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <PlacementPredictor student={studentAnalytics} />
                  <AttendancePredictor student={studentAnalytics} />
                  <MarksPredictor student={studentAnalytics} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="p-4 rounded-2xl border border-emerald-100 bg-emerald-50/40">
                    <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Key Strengths
                    </h4>
                    {studentAnalytics.strengths?.length ? (
                      <ul className="space-y-1.5">
                        {studentAnalytics.strengths.map((item, i) => (
                          <li key={i} className="text-xs text-emerald-900 flex items-start gap-1.5">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">Add marks, projects, or internships to highlight strengths.</p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl border border-amber-100 bg-amber-50/40">
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Risk & Gap Areas
                    </h4>
                    {studentAnalytics.riskFactors?.length ? (
                      <ul className="space-y-1.5">
                        {studentAnalytics.riskFactors.map((item, i) => (
                          <li key={i} className="text-xs text-amber-950 flex items-start gap-1.5">
                            <span className="text-amber-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-emerald-700 font-medium">No major academic or placement risk factors detected.</p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl border border-blue-100 bg-blue-50/40">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2.5">
                      <Lightbulb className="w-4 h-4 text-[#1464F6]" />
                      Recommended Next Actions
                    </h4>
                    <ul className="space-y-1.5">
                      {(studentAnalytics.recommendations || []).map((item, i) => (
                        <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                          <span className="text-[#1464F6] font-bold">→</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {studentAnalytics.featureNotes && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-600">{studentAnalytics.featureNotes}</p>
                  </div>
                )}
              </>
            )}

            {!studentLoading && !studentAnalytics && !studentError && (
              <div className="p-8 text-center text-sm text-slate-500">
                {students.length ? 'Select a student to load predictions.' : 'No students are available for this account.'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
>>>>>>> origin/amit
}