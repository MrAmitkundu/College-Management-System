import React, { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

const INITIAL_VISIBLE_ROWS = 30;
const LOAD_MORE_STEP = 50;

export default function MarksTable({ marks, canEdit, onEdit, onDelete }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_ROWS);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_ROWS);
  }, [marks]);

  const totalCount = Array.isArray(marks) ? marks.length : 0;
  const visibleMarks = totalCount > 0 ? marks.slice(0, visibleCount) : [];
  const remainingCount = Math.max(0, totalCount - visibleMarks.length);
  const nextBatchCount = Math.min(LOAD_MORE_STEP, remainingCount);

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, totalCount));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
              <th className="py-3.5 px-4">Student</th>
              <th className="py-3.5 px-4">Semester</th>
              <th className="py-3.5 px-4">Subject</th>
              <th className="py-3.5 px-4 text-right">Internal</th>
              <th className="py-3.5 px-4 text-right">External</th>
              <th className="py-3.5 px-4 text-right">Practical</th>
              <th className="py-3.5 px-4 text-right">Total / Max</th>
              <th className="py-3.5 px-4 text-center">Grade</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              {canEdit && <th className="py-3.5 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {visibleMarks.length === 0 ? (
              <tr>
                <td colSpan={canEdit ? 10 : 9} className="py-10 text-center text-slate-400">
                  No marks records found for the selected filters.
                </td>
              </tr>
            ) : (
              visibleMarks.map((row) => (
                <tr key={row.marks_id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{row.student_name}</div>
                    <div className="text-xs text-slate-500">
                      {row.student} • {row.student_department}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700">Sem {row.semester_number}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-800">{row.subject_name}</div>
                    <div className="text-xs text-slate-500">{row.subject_code}</div>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700">{row.internal_marks}</td>
                  <td className="py-3 px-4 text-right text-slate-700">{row.external_marks}</td>
                  <td className="py-3 px-4 text-right text-slate-700">{row.practical_marks}</td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {row.total_marks} / {row.maximum_marks}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-[#1A6DFF]">
                      {row.grade || '-'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        row.result_status === 'Pass'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {row.result_status || 'Pending'}
                    </span>
                  </td>
                  {canEdit && (
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="p-1.5 text-slate-500 hover:text-[#1A6DFF] hover:bg-blue-50 rounded-lg cursor-pointer"
                          title="Edit Marks"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(row.marks_id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Delete Marks"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {remainingCount > 0 && (
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{visibleMarks.length}</strong> of{' '}
            <strong className="text-slate-900">{totalCount}</strong> records
          </span>
          <button
            type="button"
            onClick={handleLoadMore}
            className="px-3.5 py-1.5 rounded-lg font-semibold text-white bg-[#1A6DFF] hover:bg-blue-600 transition-colors cursor-pointer"
          >
            Load More ({nextBatchCount})
          </button>
        </div>
      )}
    </div>
  );
}