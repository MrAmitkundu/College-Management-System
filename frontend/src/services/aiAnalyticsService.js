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