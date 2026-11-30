import React, { useMemo } from 'react';
import { CalendarCheck, CheckCircle, XCircle, Clock, AlertCircle, Save } from 'lucide-react';

export default function TakeAttendanceForm({
  department,
  subjects,
  deptStudents,
  sessions,
  sessionForm,
  setSessionForm,
  attendanceDraft,
  onStatusChange,
  onRemarksChange,
  onSubmit,
}) {
  const sessionEligibleStudents = useMemo(() => {
    if (!sessionForm.subject) return deptStudents;
    const chosenSub = subjects.find((s) => String(s.subject_id) === String(sessionForm.subject));
    if (!chosenSub) return deptStudents;
    return deptStudents.filter(
      (st) => Number(st.semester_number) === Number(chosenSub.semester_number)
    );
  }, [sessionForm.subject, subjects, deptStudents]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(sessionEligibleStudents);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Session Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Subject ({department})
          </label>
          <select
            required
            value={sessionForm.subject}
            onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          >
            <option value="">-- Select Subject --</option>
            {subjects.map((sub) => (
              <option key={sub.subject_id} value={sub.subject_id}>
                Sem {sub.semester_number}: {sub.subject_code} - {sub.subject_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Session Date</label>
          <input
            required
            type="date"
            value={sessionForm.session_date}
            onChange={(e) => setSessionForm({ ...sessionForm, session_date: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Lecture Number</label>
          <input
            type="number"
            min="1"
            value={sessionForm.lecture_number}
            onChange={(e) => setSessionForm({ ...sessionForm, lecture_number: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Lecture Topic</label>
          <input
            type="text"
            placeholder="e.g. Normalization & Joins"
            value={sessionForm.topic}
            onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Student Attendance Roll Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="font-bold text-slate-800 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-[#1A6DFF]" />
            Department Roll List ({sessionEligibleStudents.length} Students)
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#1A6DFF] hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Session Attendance
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sessionEligibleStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No students found for this department / semester.
                  </td>
                </tr>
              ) : (
                sessionEligibleStudents.map((stu) => {
                  const currentStatus =
                    attendanceDraft[stu.student_id]?.attendance_status || 'Present';
                  return (
                    <tr key={stu.student_id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-900">{stu.student_id}</td>
                      <td className="py-3 px-4 text-slate-800">{stu.student_name}</td>
                      <td className="py-3 px-4 text-slate-600">{stu.semester} Sem</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { label: 'Present', icon: CheckCircle, active: 'bg-emerald-600 text-white' },
                            { label: 'Absent', icon: XCircle, active: 'bg-rose-600 text-white' },
                            { label: 'Late', icon: Clock, active: 'bg-amber-500 text-white' },
                            { label: 'Excused', icon: AlertCircle, active: 'bg-slate-600 text-white' },
                          ].map((opt) => {
                            const Icon = opt.icon;
                            const isSelected = currentStatus === opt.label;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => onStatusChange(stu.student_id, opt.label)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                  isSelected
                                    ? `${opt.active} border-transparent`
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          placeholder="Optional note..."
                          value={attendanceDraft[stu.student_id]?.remarks || ''}
                          onChange={(e) => onRemarksChange(stu.student_id, e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2.5 py-1 text-xs"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Sessions History */}
      {sessions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3">
            Recent Conducted Sessions ({department})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sessions.slice(0, 6).map((sess) => (
              <div
                key={sess.attendance_session_id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-xs"
              >
                <div className="font-bold text-slate-900">
                  {sess.subject_code} - {sess.subject_name}
                </div>
                <div className="text-slate-600 mt-1">
                  Date: <span className="font-medium">{sess.session_date}</span> • Lecture #
                  {sess.lecture_number}
                </div>
                {sess.topic && (
                  <div className="text-slate-500 mt-0.5 truncate">Topic: {sess.topic}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}