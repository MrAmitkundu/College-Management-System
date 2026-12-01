<<<<<<< HEAD
import React from 'react';
=======
import React, { useState } from 'react';
>>>>>>> origin/amit
import {
  User,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  HeartPulse,
  BadgeCheck,
  Users,
<<<<<<< HEAD
} from 'lucide-react';

export default function StudentProfileView({ student }) {
  if (!student) return null;

=======
  GraduationCap,
  Wifi,
  Home,
  Clock,
  BookMarked,
  Trophy,
  Award,
  Pencil,
} from 'lucide-react';
import EditStudentModal from '../components/students/EditStudentModal';

const API_URL = 'http://127.0.0.1:8000/api/student/';

export default function StudentProfileView({ student, onStudentUpdated }) {
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (!student) return null;

  const formatHostelStatus = (val) => {
    if (val === null || val === undefined || val === '') return 'N/A';
    return Number(val) === 1 ? 'Yes (Hostel Resident)' : 'No (Day Scholar)';
  };

>>>>>>> origin/amit
  const details = [
    { label: 'Student ID', value: student.student_id, icon: BadgeCheck },
    { label: 'Department', value: student.department || 'N/A', icon: BookOpen },
    { label: 'Current Semester', value: student.semester || 'N/A', icon: BookOpen },
    { label: 'Status', value: student.status || 'N/A', icon: BadgeCheck },
<<<<<<< HEAD
    { label: 'Guardian Name', value: student.guardian_name || 'N/A', icon: Users },
=======
    { label: 'Gender', value: student.gender || 'N/A', icon: User },
    { label: 'Guardian Name', value: student.guardian_name || 'N/A', icon: Users },
    { label: 'Parent Education', value: student.parent_education || 'N/A', icon: GraduationCap },
>>>>>>> origin/amit
    { label: 'Date of Birth', value: student.date_of_birth || 'N/A', icon: Calendar },
    { label: 'Admission Date', value: student.admission_date || 'N/A', icon: Calendar },
    { label: 'Blood Group', value: student.blood_group || 'N/A', icon: HeartPulse },
    { label: 'Phone Number', value: student.phone_number || 'N/A', icon: Phone },
    { label: 'Email Address', value: student.email || 'N/A', icon: Mail },
<<<<<<< HEAD
  ];

=======
    {
      label: 'SSC Marks',
      value:
        student.ssc_marks !== null && student.ssc_marks !== undefined && student.ssc_marks !== ''
          ? `${student.ssc_marks}%`
          : 'N/A',
      icon: Award,
    },
    {
      label: 'HSC Marks',
      value:
        student.hsc_marks !== null && student.hsc_marks !== undefined && student.hsc_marks !== ''
          ? `${student.hsc_marks}%`
          : 'N/A',
      icon: Award,
    },
    { label: 'Internet Access', value: student.internet_access || 'N/A', icon: Wifi },
    { label: 'Hostel Resident', value: formatHostelStatus(student.hostel_resident), icon: Home },
    {
      label: 'Commute Time',
      value:
        student.commute_time_mins !== null &&
        student.commute_time_mins !== undefined &&
        student.commute_time_mins !== ''
          ? `${student.commute_time_mins} mins`
          : 'N/A',
      icon: Clock,
    },
    {
      label: 'Self Study Hours (Weekly)',
      value:
        student.self_study_hours_weekly !== null &&
        student.self_study_hours_weekly !== undefined &&
        student.self_study_hours_weekly !== ''
          ? `${student.self_study_hours_weekly} hrs/week`
          : 'N/A',
      icon: BookMarked,
    },
    { label: 'Tutoring', value: student.tutoring || 'N/A', icon: BookOpen },
    { label: 'Sports', value: student.sports || 'N/A', icon: Trophy },
  ];

  const handleSaveStudentSelf = async (studentId, formData) => {
    const res = await fetch(
      `${API_URL}${encodeURIComponent(studentId)}/edit/`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        data?.detail || JSON.stringify(data) || 'Failed to update details'
      );
    }
    onStudentUpdated?.(data);
  };

>>>>>>> origin/amit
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

<<<<<<< HEAD
        <span
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
            (student.status || '').toLowerCase() === 'active'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {student.status || 'Active'}
        </span>
=======
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#1464F6] text-white hover:bg-blue-700 flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Study & Commute
          </button>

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
>>>>>>> origin/amit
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
<<<<<<< HEAD
=======

      {isEditOpen && (
        <EditStudentModal
          student={student}
          isStudentSelfEdit={true}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveStudentSelf}
        />
      )}
>>>>>>> origin/amit
    </div>
  );
}