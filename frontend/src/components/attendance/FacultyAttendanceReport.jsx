import React from 'react';

export default function FacultyAttendanceReport({
  department,
  summaryList,
  filterSemester,
  setFilterSemester,
  filterMonth,
  setFilterMonth,
}) {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Filter by Semester
          </label>
          <select
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="text-sm border border-slate-200 rounded-xl px-3 py-2"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <option key={num} value={num}>
                Semester {num}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Filter by Month</label>
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="text-sm border border-slate-200 rounded-xl px-3 py-2"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3.5 px-4">Student ID</th>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Semester</th>
                <th className="py-3.5 px-4 text-right">Overall %</th>
                <th className="py-3.5 px-4 text-right">
                  {filterMonth ? `Month (${filterMonth}) %` : 'Monthly Breakdown'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {summaryList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No students found in {department} for the selected semester.
                  </td>
                </tr>
              ) : (
                summaryList.map((st) => (
                  <tr key={st.student_id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{st.student_id}</td>
                    <td className="py-3.5 px-4 text-slate-800">{st.student_name}</td>
                    <td className="py-3.5 px-4 text-slate-600">{st.semester} Sem</td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          st.overall_percentage >= 75
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {st.overall_percentage}% ({st.overall_attended}/{st.overall_total})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {filterMonth ? (
                        <span className="font-bold text-[#1A6DFF]">
                          {st.selected_month_percentage}%
                        </span>
                      ) : st.monthly_records.length === 0 ? (
                        <span className="text-xs text-slate-400">No records</span>
                      ) : (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {st.monthly_records.map((m) => (
                            <span
                              key={m.month}
                              className="px-2 py-0.5 bg-slate-100 rounded-md text-xs font-medium text-slate-700"
                            >
                              {m.month}: <strong>{m.percentage}%</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}