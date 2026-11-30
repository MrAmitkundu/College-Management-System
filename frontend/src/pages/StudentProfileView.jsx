import React from 'react';
import {
  User,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  HeartPulse,
  BadgeCheck,
  Users,
} from 'lucide-react';

export default function StudentProfileView({ student }) {
  if (!student) return null;

  const details = [
    { label: 'Student ID', value: student.student_id, icon: BadgeCheck },
    { label: 'Department', value: student.department || 'N/A', icon: BookOpen },
    { label: 'Current Semester', value: student.semester || 'N/A', icon: BookOpen },
    { label: 'Status', value: student.status || 'N/A', icon: BadgeCheck },
    { label: 'Guardian Name', value: student.guardian_name || 'N/A', icon: Users },
    { label: 'Date of Birth', value: student.date_of_birth || 'N/A', icon: Calendar },
    { label: 'Admission Date', value: student.admission_date || 'N/A', icon: Calendar },
    { label: 'Blood Group', value: student.blood_group || 'N/A', icon: HeartPulse },
    { label: 'Phone Number', value: student.phone_number || 'N/A', icon: Phone },
    { label: 'Email Address', value: student.email || 'N/A', icon: Mail },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1A6DFF]">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {student.student_name}
            </h2>
            <p className="text-sm text-slate-500">
              {student.student_id} • {student.department || 'Department N/A'} ({student.semester || 'N/A'} Semester)
            </p>
          </div>
        </div>

        <span
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
            (student.status || '').toLowerCase() === 'active'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {student.status || 'Active'}
        </span>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-4">
          Student Profile Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {details.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60 flex items-start gap-3"
              >
                <Icon className="w-4 h-4 text-[#1A6DFF] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}