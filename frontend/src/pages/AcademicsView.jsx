import React, { useState, useEffect, useMemo } from 'react';
<<<<<<< HEAD
import { BookOpen, Briefcase, Plus, Search, Filter, ShieldCheck } from 'lucide-react';
=======
import { BookOpen, Briefcase, Award, Plus, Search, Filter, ShieldCheck } from 'lucide-react';
>>>>>>> origin/amit

import MarksTable from '../components/academics/MarksTable';
import MarksModal from '../components/academics/MarksModal';
import InternshipsGrid from '../components/academics/InternshipsGrid';
import InternshipModal from '../components/academics/InternshipModal';
<<<<<<< HEAD
=======
import PlacementProfileGrid from '../components/academics/PlacementProfileGrid';
import PlacementProfileModal from '../components/academics/PlacementProfileModal';
>>>>>>> origin/amit

const API_BASE = 'http://127.0.0.1:8000/api';

export default function AcademicsView({ currentUser }) {
  const role = (currentUser?.role || 'student').toLowerCase();
  const profile = currentUser?.profile || {};
  const userId =
    role === 'student'
      ? profile.student_id || currentUser?.id || ''
      : role === 'faculty'
      ? profile.faculty_id || currentUser?.id || ''
      : 'ADMIN';
  const department = profile.department || currentUser?.department || '';
  const canEdit = role === 'admin' || role === 'faculty';

  const [activeTab, setActiveTab] = useState('marks');
  const [loading, setLoading] = useState(true);

  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);

  const [marksList, setMarksList] = useState([]);
  const [internshipsList, setInternshipsList] = useState([]);
<<<<<<< HEAD
=======
  const [placementProfilesList, setPlacementProfilesList] = useState([]);
>>>>>>> origin/amit

  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [searchStudent, setSearchStudent] = useState('');

  const [showMarksModal, setShowMarksModal] = useState(false);
  const [editingMarkId, setEditingMarkId] = useState(null);
  const [markForm, setMarkForm] = useState({
    student: '',
    semester: '',
    subject: '',
    internal_marks: 0,
    external_marks: 0,
    practical_marks: 0,
    maximum_marks: 100,
    grade: '',
    result_status: '',
  });

  const [showInternModal, setShowInternModal] = useState(false);
  const [editingInternId, setEditingInternId] = useState(null);
  const [internForm, setInternForm] = useState({
    student: '',
    company_name: '',
    internship_title: '',
    internship_type: 'Unpaid',
    start_date: '',
    end_date: '',
    stipend: 0,
    location: '',
    internship_mode: 'On-site',
    description: '',
    certificate_status: 'Pending',
  });

<<<<<<< HEAD
=======
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [profileForm, setProfileForm] = useState({
    student: '',
    projects_count: 0,
    workshops_certifications_count: 0,
    aptitude_test_score: '',
    extracurricular_count: 0,
    placement_training: 'No',
  });

>>>>>>> origin/amit
  const authQuery = `role=${encodeURIComponent(role)}&user_id=${encodeURIComponent(
    userId
  )}&department=${encodeURIComponent(department)}`;

  const fetchAllData = async () => {
    setLoading(true);
    try {
<<<<<<< HEAD
      const [metaRes, marksRes, internRes] = await Promise.all([
        fetch(`${API_BASE}/academics/metadata/?${authQuery}`),
        fetch(`${API_BASE}/academics/marks/?${authQuery}`),
        fetch(`${API_BASE}/academics/internships/?${authQuery}`),
=======
      const [metaRes, marksRes, internRes, profileRes] = await Promise.all([
        fetch(`${API_BASE}/academics/metadata/?${authQuery}`),
        fetch(`${API_BASE}/academics/marks/?${authQuery}`),
        fetch(`${API_BASE}/academics/internships/?${authQuery}`),
        fetch(`${API_BASE}/academics/placement-profiles/?${authQuery}`),
>>>>>>> origin/amit
      ]);

      const metaData = await metaRes.json();
      const marksData = await marksRes.json();
      const internData = await internRes.json();
<<<<<<< HEAD
=======
      const profileData = await profileRes.json();
>>>>>>> origin/amit

      setSemesters(metaData.semesters || []);
      setSubjects(metaData.subjects || []);
      setStudents(metaData.students || []);
      setMarksList(Array.isArray(marksData) ? marksData : []);
      setInternshipsList(Array.isArray(internData) ? internData : []);
<<<<<<< HEAD
=======
      setPlacementProfilesList(Array.isArray(profileData) ? profileData : []);
>>>>>>> origin/amit
    } catch (err) {
      console.error('Error loading academic data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [role, userId, department]);

  // Only semesters that actually appear in the fetched marksList
  const availableFilterSemesters = useMemo(() => {
    const semMap = new Map();
    const metadataById = new Map(semesters.map((s) => [String(s.semester_id), s]));

    marksList.forEach((m) => {
      const semKey = String(m.semester);
      if (!m.semester || semMap.has(semKey)) return;

      const metaSem = metadataById.get(semKey);
      semMap.set(semKey, {
        semester_id: m.semester,
        semester_number: m.semester_number ?? metaSem?.semester_number ?? '',
        academic_year: metaSem?.academic_year || '',
      });
    });

    return Array.from(semMap.values()).sort(
      (a, b) => Number(a.semester_number || 0) - Number(b.semester_number || 0)
    );
  }, [marksList, semesters]);

  useEffect(() => {
    if (
      selectedSemester &&
      !availableFilterSemesters.some((sem) => String(sem.semester_id) === String(selectedSemester))
    ) {
      setSelectedSemester('');
      setSelectedSubject('');
    }
  }, [availableFilterSemesters, selectedSemester]);

  // Marks matching student search and selected semester (used to derive available subjects)
  const semesterAndStudentFilteredMarks = useMemo(() => {
    return marksList.filter((m) => {
      if (selectedSemester && String(m.semester) !== String(selectedSemester)) return false;
      if (searchStudent) {
        const q = searchStudent.toLowerCase();
        const matchId = (m.student || '').toLowerCase().includes(q);
        const matchName = (m.student_name || '').toLowerCase().includes(q);
        if (!matchId && !matchName) return false;
      }
      return true;
    });
  }, [marksList, selectedSemester, searchStudent]);

  // Only subjects present in the displayed/available marks for the active semester filter
  const availableFilterSubjects = useMemo(() => {
    const subMap = new Map();
    const metadataById = new Map(subjects.map((s) => [String(s.subject_id), s]));

    semesterAndStudentFilteredMarks.forEach((m) => {
      const subKey = String(m.subject);
      if (!m.subject || subMap.has(subKey)) return;

      const metaSub = metadataById.get(subKey);
      subMap.set(subKey, {
        subject_id: m.subject,
        subject_code: m.subject_code || metaSub?.subject_code || '',
        subject_name: m.subject_name || metaSub?.subject_name || '',
      });
    });

    return Array.from(subMap.values()).sort((a, b) =>
      String(a.subject_code).localeCompare(String(b.subject_code))
    );
  }, [semesterAndStudentFilteredMarks, subjects]);

  useEffect(() => {
    if (
      selectedSubject &&
      !availableFilterSubjects.some((sub) => String(sub.subject_id) === String(selectedSubject))
    ) {
      setSelectedSubject('');
    }
  }, [availableFilterSubjects, selectedSubject]);

  const visibleMarks = useMemo(() => {
    if (!selectedSubject) return semesterAndStudentFilteredMarks;
    return semesterAndStudentFilteredMarks.filter(
      (m) => String(m.subject) === String(selectedSubject)
    );
  }, [semesterAndStudentFilteredMarks, selectedSubject]);

  const visibleInternships = useMemo(() => {
    return internshipsList.filter((item) => {
      if (!searchStudent) return true;
      const q = searchStudent.toLowerCase();
      return (
        (item.student || '').toLowerCase().includes(q) ||
        (item.student_name || '').toLowerCase().includes(q) ||
        (item.company_name || '').toLowerCase().includes(q)
      );
    });
  }, [internshipsList, searchStudent]);

<<<<<<< HEAD
=======
  const visiblePlacementProfiles = useMemo(() => {
    return placementProfilesList.filter((item) => {
      if (!searchStudent) return true;
      const q = searchStudent.toLowerCase();
      return (
        (item.student || '').toLowerCase().includes(q) ||
        (item.student_name || '').toLowerCase().includes(q) ||
        (item.placement_training || '').toLowerCase().includes(q)
      );
    });
  }, [placementProfilesList, searchStudent]);

>>>>>>> origin/amit
  const openAddMarkModal = () => {
    setEditingMarkId(null);
    setMarkForm({
      student: '',
      semester: '',
      subject: '',
      internal_marks: 0,
      external_marks: 0,
      practical_marks: 0,
      maximum_marks: 100,
      grade: '',
      result_status: '',
    });
    setShowMarksModal(true);
  };

  const openEditMarkModal = (row) => {
    setEditingMarkId(row.marks_id);
    setMarkForm({
      student: row.student,
      semester: row.semester,
      subject: row.subject,
      internal_marks: row.internal_marks,
      external_marks: row.external_marks,
      practical_marks: row.practical_marks,
      maximum_marks: row.maximum_marks,
      grade: row.grade || '',
      result_status: row.result_status || '',
    });
    setShowMarksModal(true);
  };

  const handleSaveMark = async (e) => {
    e.preventDefault();
    const url = editingMarkId
      ? `${API_BASE}/academics/marks/${editingMarkId}/`
      : `${API_BASE}/academics/marks/`;
    const method = editingMarkId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...markForm, role, user_id: userId, department }),
    });

    if (res.ok) {
      setShowMarksModal(false);
      fetchAllData();
    } else {
      const err = await res.json();
      alert(err.detail || JSON.stringify(err));
    }
  };

  const handleDeleteMark = async (marksId) => {
    if (!window.confirm('Delete this marks record?')) return;
    const res = await fetch(`${API_BASE}/academics/marks/${marksId}/?${authQuery}`, {
      method: 'DELETE',
    });
    if (res.ok) fetchAllData();
  };

  const openAddInternModal = () => {
    setEditingInternId(null);
    setInternForm({
      student: '',
      company_name: '',
      internship_title: '',
      internship_type: 'Unpaid',
      start_date: '',
      end_date: '',
      stipend: 0,
      location: '',
      internship_mode: 'On-site',
      description: '',
      certificate_status: 'Pending',
    });
    setShowInternModal(true);
  };

  const openEditInternModal = (row) => {
    setEditingInternId(row.internship_id);
    setInternForm({
      student: row.student,
      company_name: row.company_name,
      internship_title: row.internship_title || '',
      internship_type: row.internship_type || 'Unpaid',
      start_date: row.start_date || '',
      end_date: row.end_date || '',
      stipend: row.stipend || 0,
      location: row.location || '',
      internship_mode: row.internship_mode || 'On-site',
      description: row.description || '',
      certificate_status: row.certificate_status || 'Pending',
    });
    setShowInternModal(true);
  };

  const handleSaveInternship = async (e) => {
    e.preventDefault();
    const url = editingInternId
      ? `${API_BASE}/academics/internships/${editingInternId}/`
      : `${API_BASE}/academics/internships/`;
    const method = editingInternId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...internForm,
        start_date: internForm.start_date || null,
        end_date: internForm.end_date || null,
        role,
        user_id: userId,
        department,
      }),
    });

    if (res.ok) {
      setShowInternModal(false);
      fetchAllData();
    } else {
      const err = await res.json();
      alert(err.detail || JSON.stringify(err));
    }
  };

  const handleDeleteInternship = async (internshipId) => {
    if (!window.confirm('Delete this internship record?')) return;
    const res = await fetch(`${API_BASE}/academics/internships/${internshipId}/?${authQuery}`, {
      method: 'DELETE',
    });
    if (res.ok) fetchAllData();
  };

<<<<<<< HEAD
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Academic Details & Internships</h1>
=======
  const openAddProfileModal = () => {
    setEditingProfileId(null);
    setProfileForm({
      student: '',
      projects_count: 0,
      workshops_certifications_count: 0,
      aptitude_test_score: '',
      extracurricular_count: 0,
      placement_training: 'No',
    });
    setShowProfileModal(true);
  };

  const openEditProfileModal = (row) => {
    setEditingProfileId(row.placement_profile_id);
    setProfileForm({
      student: row.student,
      projects_count: row.projects_count ?? 0,
      workshops_certifications_count: row.workshops_certifications_count ?? 0,
      aptitude_test_score: row.aptitude_test_score ?? '',
      extracurricular_count: row.extracurricular_count ?? 0,
      placement_training: row.placement_training || 'No',
    });
    setShowProfileModal(true);
  };

  const handleSavePlacementProfile = async (e) => {
    e.preventDefault();
    const url = editingProfileId
      ? `${API_BASE}/academics/placement-profiles/${editingProfileId}/`
      : `${API_BASE}/academics/placement-profiles/`;
    const method = editingProfileId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...profileForm,
        aptitude_test_score:
          profileForm.aptitude_test_score === '' ? null : profileForm.aptitude_test_score,
        role,
        user_id: userId,
        department,
      }),
    });

    if (res.ok) {
      setShowProfileModal(false);
      fetchAllData();
    } else {
      const err = await res.json();
      alert(err.detail || JSON.stringify(err));
    }
  };

  const handleDeletePlacementProfile = async (profileId) => {
    if (!window.confirm('Delete this placement profile record?')) return;
    const res = await fetch(
      `${API_BASE}/academics/placement-profiles/${profileId}/?${authQuery}`,
      {
        method: 'DELETE',
      }
    );
    if (res.ok) fetchAllData();
  };

  const handlePrimaryAddClick = () => {
    if (activeTab === 'marks') openAddMarkModal();
    else if (activeTab === 'internships') openAddInternModal();
    else openAddProfileModal();
  };

  const getPrimaryAddLabel = () => {
    if (activeTab === 'marks') return 'Add Subject Marks';
    if (activeTab === 'internships') return 'Add Internship';
    return 'Add Placement Profile';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Academic Details & Placement Profile
            </h1>
>>>>>>> origin/amit
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#1A6DFF] border border-blue-200 uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              {role === 'admin'
                ? 'Admin Full Access'
                : role === 'faculty'
                ? `Faculty (${department})`
                : 'Student Read-Only'}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {role === 'student'
<<<<<<< HEAD
              ? 'View your semester-wise subject marks, grades, and verified internship records.'
              : 'Add, edit, and manage semester-wise subject marks and student internship records.'}
=======
              ? 'View your semester-wise subject marks, verified internships, and placement readiness profile.'
              : 'Add, edit, and manage semester-wise subject marks, internships, and student placement profiles.'}
>>>>>>> origin/amit
          </p>
        </div>

        {/* Sub-navigation Tabs */}
<<<<<<< HEAD
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl">
=======
        <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-xl">
>>>>>>> origin/amit
          <button
            type="button"
            onClick={() => setActiveTab('marks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'marks'
                ? 'bg-white text-[#1A6DFF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Marks & Results
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('internships')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'internships'
                ? 'bg-white text-[#1A6DFF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Internships
          </button>
<<<<<<< HEAD
=======
          <button
            type="button"
            onClick={() => setActiveTab('placement')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'placement'
                ? 'bg-white text-[#1A6DFF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-4 h-4" />
            Placement Profile
          </button>
>>>>>>> origin/amit
        </div>
      </div>

      {/* Filters & Action Bar */}
<<<<<<< HEAD
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {role !== 'student' && (
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student ID or name..."
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              />
            </div>
          )}

          {activeTab === 'marks' && (
            <>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={selectedSemester}
                  onChange={(e) => {
                    setSelectedSemester(e.target.value);
                    setSelectedSubject('');
                  }}
                  className="text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
                >
                  <option value="">All Semesters</option>
                  {availableFilterSemesters.map((sem) => (
                    <option key={sem.semester_id} value={sem.semester_id}>
                      Sem {sem.semester_number}
                      {sem.academic_year ? ` (${sem.academic_year})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
              >
                <option value="">All Subjects</option>
                {availableFilterSubjects.map((sub) => (
                  <option key={sub.subject_id} value={sub.subject_id}>
                    {sub.subject_code} - {sub.subject_name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={activeTab === 'marks' ? openAddMarkModal : openAddInternModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A6DFF] hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {activeTab === 'marks' ? 'Add Subject Marks' : 'Add Internship'}
          </button>
        )}
      </div>
=======
      {(role !== 'student' || activeTab === 'marks' || canEdit) && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {role !== 'student' && (
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student ID or name..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
                />
              </div>
            )}

            {activeTab === 'marks' && (
              <>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={selectedSemester}
                    onChange={(e) => {
                      setSelectedSemester(e.target.value);
                      setSelectedSubject('');
                    }}
                    className="text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
                  >
                    <option value="">All Semesters</option>
                    {availableFilterSemesters.map((sem) => (
                      <option key={sem.semester_id} value={sem.semester_id}>
                        Sem {sem.semester_number}
                        {sem.academic_year ? ` (${sem.academic_year})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF]"
                >
                  <option value="">All Subjects</option>
                  {availableFilterSubjects.map((sub) => (
                    <option key={sub.subject_id} value={sub.subject_id}>
                      {sub.subject_code} - {sub.subject_name}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={handlePrimaryAddClick}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A6DFF] hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {getPrimaryAddLabel()}
            </button>
          )}
        </div>
      )}
>>>>>>> origin/amit

      {/* Main Tab Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          Loading academic records...
        </div>
      ) : activeTab === 'marks' ? (
        <MarksTable
          marks={visibleMarks}
          canEdit={canEdit}
          onEdit={openEditMarkModal}
          onDelete={handleDeleteMark}
        />
<<<<<<< HEAD
      ) : (
=======
      ) : activeTab === 'internships' ? (
>>>>>>> origin/amit
        <InternshipsGrid
          internships={visibleInternships}
          canEdit={canEdit}
          onEdit={openEditInternModal}
          onDelete={handleDeleteInternship}
        />
<<<<<<< HEAD
=======
      ) : (
        <PlacementProfileGrid
          profiles={visiblePlacementProfiles}
          canEdit={canEdit}
          onEdit={openEditProfileModal}
          onDelete={handleDeletePlacementProfile}
        />
>>>>>>> origin/amit
      )}

      {/* Modals */}
      {canEdit && (
        <>
          <MarksModal
            isOpen={showMarksModal}
            onClose={() => setShowMarksModal(false)}
            onSubmit={handleSaveMark}
            editingMarkId={editingMarkId}
            markForm={markForm}
            setMarkForm={setMarkForm}
            students={students}
            semesters={semesters}
            subjects={subjects}
            marksList={marksList}
          />
          <InternshipModal
            isOpen={showInternModal}
            onClose={() => setShowInternModal(false)}
            onSubmit={handleSaveInternship}
            editingInternId={editingInternId}
            internForm={internForm}
            setInternForm={setInternForm}
            students={students}
          />
<<<<<<< HEAD
=======
          <PlacementProfileModal
            isOpen={showProfileModal}
            onClose={() => setShowProfileModal(false)}
            onSubmit={handleSavePlacementProfile}
            editingProfileId={editingProfileId}
            profileForm={profileForm}
            setProfileForm={setProfileForm}
            students={students}
            profilesList={placementProfilesList}
          />
>>>>>>> origin/amit
        </>
      )}
    </div>
  );
}