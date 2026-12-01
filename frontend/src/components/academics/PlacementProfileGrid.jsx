import React from 'react';
import {
  Award,
  FolderGit2,
  BrainCircuit,
  Trophy,
  GraduationCap,
  Edit2,
  Trash2,
  Clock,
} from 'lucide-react';

export default function PlacementProfileGrid({
  profiles,
  canEdit,
  onEdit,
  onDelete,
}) {
  if (!profiles || profiles.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
        <Award className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800">
          No Placement Profiles Found
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          {canEdit
            ? 'Click "Add Placement Profile" to record projects, certifications, aptitude scores, and training status.'
            : 'Your placement readiness profile has not been added yet.'}
        </p>
      </div>
    );
  }

  const getTrainingBadge = (status) => {
    const normalized = String(status || '').trim().toLowerCase();
    if (normalized === 'yes' || normalized === 'completed') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (normalized === 'in progress') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {profiles.map((item) => (
        <div
          key={item.placement_profile_id}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
        >
          <div>
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1A6DFF]">
                    {item.student}
                  </span>
                  {item.student_semester && (
                    <span className="text-xs font-medium text-slate-500">
                      {item.student_semester} Sem
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">
                  {item.student_name || item.student}
                </h3>
                {item.student_department && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.student_department}
                  </p>
                )}
              </div>

              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getTrainingBadge(
                  item.placement_training
                )}`}
              >
                Training: {item.placement_training || 'No'}
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <FolderGit2 className="w-3.5 h-3.5 text-[#1A6DFF]" />
                  Projects
                </div>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {item.projects_count ?? 0}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                  Workshops / Certs
                </div>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {item.workshops_certifications_count ?? 0}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BrainCircuit className="w-3.5 h-3.5 text-emerald-600" />
                  Aptitude Score
                </div>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {item.aptitude_test_score !== null &&
                  item.aptitude_test_score !== undefined
                    ? `${item.aptitude_test_score}%`
                    : 'N/A'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  Extracurriculars
                </div>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {item.extracurricular_count ?? 0}
                </p>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {item.updated_at
                ? `Updated ${new Date(item.updated_at).toLocaleDateString()}`
                : 'Active Profile'}
            </span>

            {canEdit && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="p-1.5 text-slate-500 hover:text-[#1A6DFF] hover:bg-blue-50 rounded-lg transition cursor-pointer"
                  title="Edit Placement Profile"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.placement_profile_id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Delete Placement Profile"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}