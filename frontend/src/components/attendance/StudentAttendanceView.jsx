import React from 'react';
import { BarChart3 } from 'lucide-react';

export default function StudentAttendanceView({ loading, myRecord }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Attendance Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            Read-only summary of your overall and monthly attendance percentage.
          </p>
        </div>
        {myRecord && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3 text-right">
            <div className="text-xs font-semibold text-[#1A6DFF] uppercase">Overall Attendance</div>
            <div className="text-3xl font-extrabold text-[#092147]">
              {myRecord.overall_percentage}%
            </div>
            <div className="text-xs text-slate-600">
              {myRecord.overall_attended} / {myRecord.overall_total} lectures attended
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500">
          Loading attendance...
        </div>
      ) : !myRecord || myRecord.monthly_records.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
          No attendance sessions recorded for your ID yet.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1A6DFF]" />
            Month-Wise Attendance Breakdown
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3.5 px-6">Month</th>
                  <th className="py-3.5 px-6 text-right">Attended</th>
                  <th className="py-3.5 px-6 text-right">Total Lectures</th>
                  <th className="py-3.5 px-6 text-right">Monthly Percentage</th>
                  <th className="py-3.5 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {myRecord.monthly_records.map((m) => (
                  <tr key={m.month} className="hover:bg-slate-50">
                    <td className="py-3.5 px-6 font-semibold text-slate-900">{m.month}</td>
                    <td className="py-3.5 px-6 text-right text-slate-700">{m.attended_classes}</td>
                    <td className="py-3.5 px-6 text-right text-slate-700">{m.total_classes}</td>
                    <td className="py-3.5 px-6 text-right font-bold text-slate-900">
                      {m.percentage}%
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          m.percentage >= 75
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {m.percentage >= 75 ? 'Good Standing' : 'Below 75%'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}