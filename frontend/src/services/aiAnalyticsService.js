<<<<<<< HEAD
// Mock database of students for individual analytics lookup
export const MOCK_STUDENTS = [
  {
    id: 'STU2026001',
    name: 'Aarav Sharma',
    department: 'CSE',
    semester: 6,
    currentCgpa: 8.6,
    currentAttendance: 88,
    codingScore: 84,
    internships: 2,
    backlogs: 0,
    placement: {
      probability: 91,
      expectedPackageLpa: '11.5 - 14.0 LPA',
      tier: 'Tier-1 Product',
      topStrengths: ['DSA & Problem Solving', '2 Completed Internships', 'High CGPA'],
      improvementTip: 'Add 1 cloud/system-design project to push probability above 95%.'
    },
    attendance: {
      predictedEndSem: 86,
      status: 'Safe',
      classesCanMiss: 9,
      monthlyTrend: [
        { month: 'Aug', actual: 92, predicted: 92 },
        { month: 'Sep', actual: 89, predicted: 89 },
        { month: 'Oct', actual: 88, predicted: 88 },
        { month: 'Nov', actual: null, predicted: 87 },
        { month: 'Dec', actual: null, predicted: 86 },
      ]
    },
    marks: {
      predictedNextSgpa: 8.85,
      subjectForecasts: [
        { subject: 'Machine Learning', currentInternal: 27, predictedTotal: 89 },
        { subject: 'Cloud Computing', currentInternal: 25, predictedTotal: 84 },
        { subject: 'Compiler Design', currentInternal: 26, predictedTotal: 86 },
        { subject: 'Software Engg.', currentInternal: 28, predictedTotal: 92 },
      ]
    }
  },
  {
    id: 'STU2026002',
    name: 'Priya Verma',
    department: 'ECE',
    semester: 6,
    currentCgpa: 7.2,
    currentAttendance: 69,
    codingScore: 61,
    internships: 0,
    backlogs: 1,
    placement: {
      probability: 54,
      expectedPackageLpa: '4.5 - 6.0 LPA',
      tier: 'IT Services / Core Entry',
      topStrengths: ['Embedded Systems Lab', 'Good Communication'],
      improvementTip: 'Clear 1 active backlog and complete an industry internship to unlock Tier-1 drives.'
    },
    attendance: {
      predictedEndSem: 66,
      status: 'Critical Risk',
      classesNeededFor75: 14,
      monthlyTrend: [
        { month: 'Aug', actual: 78, predicted: 78 },
        { month: 'Sep', actual: 73, predicted: 73 },
        { month: 'Oct', actual: 69, predicted: 69 },
        { month: 'Nov', actual: null, predicted: 67 },
        { month: 'Dec', actual: null, predicted: 66 },
      ]
    },
    marks: {
      predictedNextSgpa: 7.35,
      subjectForecasts: [
        { subject: 'VLSI Design', currentInternal: 19, predictedTotal: 68 },
        { subject: 'Digital Signal Proc.', currentInternal: 21, predictedTotal: 74 },
        { subject: 'Microcontrollers', currentInternal: 23, predictedTotal: 78 },
        { subject: 'Control Systems', currentInternal: 18, predictedTotal: 65 },
      ]
    }
  },
  {
    id: 'STU2026003',
    name: 'Rohan Das',
    department: 'ME',
    semester: 4,
    currentCgpa: 7.9,
    currentAttendance: 77,
    codingScore: 55,
    internships: 1,
    backlogs: 0,
    placement: {
      probability: 74,
      expectedPackageLpa: '6.0 - 7.8 LPA',
      tier: 'Core Manufacturing / Analytics',
      topStrengths: ['CAD/CAM Certification', 'Zero Backlogs'],
      improvementTip: 'Build Python/Data Analytics skills alongside core CAD to target consulting roles.'
    },
    attendance: {
      predictedEndSem: 75,
      status: 'Borderline',
      classesCanMiss: 1,
      monthlyTrend: [
        { month: 'Aug', actual: 82, predicted: 82 },
        { month: 'Sep', actual: 79, predicted: 79 },
        { month: 'Oct', actual: 77, predicted: 77 },
        { month: 'Nov', actual: null, predicted: 76 },
        { month: 'Dec', actual: null, predicted: 75 },
      ]
    },
    marks: {
      predictedNextSgpa: 8.05,
      subjectForecasts: [
        { subject: 'Thermodynamics II', currentInternal: 24, predictedTotal: 81 },
        { subject: 'Fluid Mechanics', currentInternal: 22, predictedTotal: 77 },
        { subject: 'Machine Design', currentInternal: 25, predictedTotal: 84 },
        { subject: 'Manufacturing Tech', currentInternal: 23, predictedTotal: 79 },
      ]
    }
  }
];

// Whole-college aggregated ML insights
export const getCollegeAiSummary = async () => {
  // TODO: Replace with: const res = await fetch('/api/ai/college-summary'); return res.json();
  return {
    totalStudents: 2450,
    predictedPlacementRate: 84.2,
    avgPredictedAttendance: 81.5,
    atRiskAttendanceCount: 198,
    predictedCollegeAvgSgpa: 8.12,
    departmentForecasts: [
      { dept: 'CSE', placementProb: 92, avgAttendance: 85, avgMarks: 84 },
      { dept: 'IT', placementProb: 89, avgAttendance: 83, avgMarks: 82 },
      { dept: 'ECE', placementProb: 81, avgAttendance: 80, avgMarks: 78 },
      { dept: 'EE', placementProb: 76, avgAttendance: 78, avgMarks: 76 },
      { dept: 'ME', placementProb: 73, avgAttendance: 77, avgMarks: 75 },
      { dept: 'CE', placementProb: 70, avgAttendance: 79, avgMarks: 74 },
    ]
  };
};

// Fetch single student analytics or run custom what-if simulation
export const getStudentAiAnalytics = async (studentId) => {
  // TODO: Replace with: const res = await fetch(`/api/ai/student/${studentId}`); return res.json();
  return MOCK_STUDENTS.find((s) => s.id === studentId) || MOCK_STUDENTS[0];
};
=======
const API_BASE_URL = 'http://127.0.0.1:8000/api';
const AUTH_STORAGE_KEY = 'bb_college_auth_user';

function getActorHeaders(extra = {}) {
  const headers = new Headers(extra);
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    const user = saved ? JSON.parse(saved) : null;
    if (user?.role) headers.set('X-Actor-Role', user.role);
    if (user?.id) headers.set('X-Actor-Id', String(user.id));
    if (user?.name) headers.set('X-Actor-Name', user.name);
  } catch {
    // Fallback to API authorization error
  }
  return headers;
}

async function apiGet(path, signal) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: getActorHeaders(),
    signal,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.detail || `Request failed (${response.status})`);
  }
  return payload;
}

export async function getStudentsForAnalytics(currentUser, signal) {
  if (currentUser?.role === 'student') {
    const profile = currentUser.profile || {};
    return [{
      id: profile.student_id || currentUser.id,
      name: profile.student_name || currentUser.name,
      department: profile.department || '',
      semester: profile.semester || '',
    }].filter((student) => student.id);
  }

  const students = await apiGet('/student/', signal);
  const normalized = (Array.isArray(students) ? students : []).map((student) => ({
    id: student.student_id,
    name: student.student_name,
    department: student.department || 'Unassigned',
    semester: student.semester || '—',
  })).filter((student) => student.id);

  if (currentUser?.role === 'faculty') {
    const department = currentUser.profile?.department;
    return normalized.filter((student) =>
      String(student.department).toLowerCase() === String(department || '').toLowerCase()
    );
  }
  return normalized;
}

export async function getCollegeAiSummary(signal) {
  const data = await apiGet('/ai/summary/', signal);
  const departments = (data.departmentForecasts || []).map((item) => ({
    dept: item.department || 'Unassigned',
    students: item.students ?? 0,
    placementProb: Number(item.avgPlacementProbability ?? 0),
    avgAttendance: Number(item.avgAttendance ?? 0),
    avgProjectedAttendance: Number(item.avgProjectedAttendance ?? item.avgAttendance ?? 0),
    avgMarks: Number(item.avgPredictedGPA ?? 0) * 25,
    avgPredictedGPA: Number(item.avgPredictedGPA ?? 0),
    riskCount: Number(item.riskCount ?? 0),
  }));
  return {
    totalStudents: Number(data.totalStudents ?? 0),
    predictedPlacementRate: Number(data.avgPlacementProbability ?? 0),
    avgPredictedAttendance: Number(data.avgProjectedAttendance ?? data.avgAttendance ?? 0),
    avgRecordedAttendance: Number(data.avgAttendance ?? 0),
    atRiskAcademicCount: Number(data.riskCount ?? 0),
    readyForPlacementCount: Number(data.readyForPlacementCount ?? 0),
    predictedCollegeAvgSgpa: Number(data.avgPredictedGPA ?? 0),
    departmentForecasts: departments,
    predictions: data.predictions || [],
  };
}

export async function getStudentAiAnalytics(studentId, signal) {
  if (!studentId) throw new Error('Select a student to view analytics.');
  const data = await apiGet(`/ai/student/${encodeURIComponent(studentId)}/`, signal);

  const placementProbability = Number(data.placementProbability ?? 0);
  const attendancePercentage = Number(data.attendancePercentage ?? 0);
  const attendancePropensity = Number(data.attendancePropensity ?? 0);
  const projectedAttendance = Number(data.projectedAttendance ?? attendancePercentage);
  const predictedGPA = Number(data.predictedGPA ?? 0);
  const risk = data.academicRisk || 'Moderate Risk';

  return {
    id: data.studentId,
    studentId: data.studentId,
    name: data.name || 'Student',
    department: data.department || '—',
    semester: data.semester || '—',
    currentAttendance: attendancePercentage,
    attendancePercentage,
    attendancePropensity,
    projectedAttendance,
    attendanceTotalClasses: Number(data.attendanceTotalClasses ?? 0),
    attendancePresentClasses: Number(data.attendancePresentClasses ?? 0),
    attendanceAbsentClasses: Number(data.attendanceAbsentClasses ?? 0),
    internships: Number(data.internships ?? 0),
    placementProbability,
    placementPredictedClass: data.placementPredictedClass || (placementProbability >= 50 ? 'Placed' : 'NotPlaced'),
    placementTier: data.placementTier || 'Developing',
    predictedGPA,
    academicRisk: risk,
    strengths: Array.isArray(data.strengths) ? data.strengths : [],
    riskFactors: Array.isArray(data.riskFactors) ? data.riskFactors : [],
    simulations: Array.isArray(data.simulations) ? data.simulations : [],
    recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
    profileSnapshot: data.profileSnapshot || {},
    featureNotes: data.featureNotes || '',
    marks: {
      currentPercentage: Number(data.currentPercentage ?? 0),
      projectedPercentage: Number(data.projectedPercentage ?? 0),
      predictedGPA,
    },
  };
}
>>>>>>> origin/amit
