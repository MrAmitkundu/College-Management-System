import React from 'react';
import { Building2, Pencil, Trash2 } from 'lucide-react';

export default function InternshipsGrid({ internships, canEdit, onEdit, onDelete }) {
  if (internships.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
        No internship records found.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {internships.map((item) => (
        <div
          key={item.internship_id}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#1A6DFF] uppercase tracking-wide">
                  {item.student_name} ({item.student}) • {item.student_department}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {item.company_name}
                </h3>
                <p className="text-sm font-medium text-slate-600">
                  {item.internship_title || 'Intern'}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  item.certificate_status === 'Verified' || item.certificate_status === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {item.certificate_status}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
              <span className="px-2.5 py-1 bg-slate-100 rounded-lg font-medium">
                {item.internship_mode || 'On-site'}
              </span>
              <span className="px-2.5 py-1 bg-slate-100 rounded-lg font-medium">
                {item.internship_type} {Number(item.stipend) > 0 ? `(₹${item.stipend})` : ''}
              </span>
              {item.location && (
                <span className="px-2.5 py-1 bg-slate-100 rounded-lg">{item.location}</span>
              )}
              {item.start_date && (
                <span className="px-2.5 py-1 bg-slate-100 rounded-lg">
                  {item.start_date} → {item.end_date || 'Ongoing'}
                </span>
              )}
            </div>

            {item.description && <p className="mt-3 text-sm text-slate-600">{item.description}</p>}
          </div>

          {canEdit && (
            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A6DFF] hover:bg-blue-50 rounded-lg cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.internship_id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}