import React from 'react';
import { X } from 'lucide-react';
import StudentSearchSelect from './StudentSearchSelect';

export default function InternshipModal({
  isOpen,
  onClose,
  onSubmit,
  editingInternId,
  internForm,
  setInternForm,
  students,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            {editingInternId ? 'Edit Internship Record' : 'Add Internship Record'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Student</label>
            <StudentSearchSelect
              required
              disabled={Boolean(editingInternId)}
              students={students}
              value={internForm.student}
              onChange={(studentId) => setInternForm({ ...internForm, student: studentId })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
              <input
                required
                type="text"
                value={internForm.company_name}
                onChange={(e) => setInternForm({ ...internForm, company_name: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Role / Title</label>
              <input
                type="text"
                value={internForm.internship_title}
                onChange={(e) => setInternForm({ ...internForm, internship_title: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
              <select
                value={internForm.internship_type}
                onChange={(e) => setInternForm({ ...internForm, internship_type: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Stipend (₹)</label>
              <input
                type="number"
                value={internForm.stipend}
                onChange={(e) => setInternForm({ ...internForm, stipend: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mode</label>
              <select
                value={internForm.internship_mode}
                onChange={(e) => setInternForm({ ...internForm, internship_mode: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
              <input
                type="date"
                value={internForm.start_date}
                onChange={(e) => setInternForm({ ...internForm, start_date: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
              <input
                type="date"
                value={internForm.end_date}
                onChange={(e) => setInternForm({ ...internForm, end_date: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
              <input
                type="text"
                value={internForm.location}
                onChange={(e) => setInternForm({ ...internForm, location: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Certificate Status
              </label>
              <select
                value={internForm.certificate_status}
                onChange={(e) =>
                  setInternForm({ ...internForm, certificate_status: e.target.value })
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Verified">Verified</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <textarea
              rows="2"
              value={internForm.description}
              onChange={(e) => setInternForm({ ...internForm, description: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-[#1A6DFF] text-white hover:bg-blue-700 rounded-xl cursor-pointer"
            >
              Save Internship
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}