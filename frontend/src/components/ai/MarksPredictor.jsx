import React from 'react';
<<<<<<< HEAD
import { GraduationCap } from 'lucide-react';

export default function MarksPredictor({ student }) {
  if (!student) return null;
  const { marks, currentCgpa } = student;

  return (
    <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Marks & SGPA Prediction</h3>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 my-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Current CGPA</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{currentCgpa}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Predicted SGPA</p>
            <p className="text-2xl font-bold text-indigo-600 mt-0.5">{marks.predictedNextSgpa}</p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">
            Subject End-Sem Forecast (Out of 100)
          </p>
          {marks.subjectForecasts.map((sub, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">{sub.subject}</span>
                <span className="font-bold text-indigo-600">{sub.predictedTotal}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${sub.predictedTotal}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Internal Score: {sub.currentInternal}/30
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
=======
import { GraduationCap, TrendingUp } from 'lucide-react';

export default function MarksPredictor({ student }) {
  if (!student) return null;

  const percentage = Number(student.marks?.currentPercentage || 0);
  const projectedPct = Number(student.marks?.projectedPercentage || 0);
  const gpa = Number(student.predictedGPA || 0);
  const risk = student.academicRisk || 'Moderate Risk';
  const academicSims = (student.simulations || []).filter(
    (s) => s.area === 'Academics' || s.area === 'Attendance'
  );

  const riskBadge =
    risk === 'Safe' || risk === 'Low Risk'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : risk === 'Moderate Risk'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <section className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 rounded-xl">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
            </span>
            <h3 className="text-sm font-bold text-slate-800">Academic Performance</h3>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${riskBadge}`}>
            {risk}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-100">
          <div>
            <p className="text-[10px] text-slate-400 font-semibold uppercase">Recorded Marks</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{percentage.toFixed(1)}%</p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {percentage > 0 ? `CGPA ~${(percentage / 10).toFixed(2)} / 10` : 'No marks entered'}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-semibold uppercase">Predicted GPA</p>
            <p className="text-2xl font-bold text-indigo-600 mt-0.5">
              {gpa.toFixed(2)} <span className="text-xs font-medium text-slate-400">/ 4.0</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Est. score: ~{projectedPct.toFixed(0)}%
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold text-slate-600 uppercase flex items-center gap-1.5 mb-2">
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
          Academic Impact Drivers
        </p>
        {academicSims.length > 0 ? (
          <ul className="space-y-1.5">
            {academicSims.slice(0, 2).map((sim, idx) => (
              <li key={idx} className="text-[11px] p-2 rounded-lg bg-indigo-50/70 border border-indigo-100 text-indigo-950">
                <span className="font-semibold block">{sim.action}</span>
                <span className="text-indigo-700">{sim.impact}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[11px] text-slate-600">
              Weekly self-study ({student.profileSnapshot?.studyHoursWeekly ?? 0} hrs/wk) and attendance habits support a steady GPA trajectory.
            </p>
          </div>
        )}
      </div>
    </section>
>>>>>>> origin/amit
  );
}