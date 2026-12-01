import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Check, X } from 'lucide-react';

export default function StudentSearchSelect({
  students = [],
  value,
  onChange,
  disabled = false,
  required = false,
}) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedStudent = useMemo(
    () => students.find((s) => String(s.student_id) === String(value)),
    [students, value]
  );

  // Sync input text whenever value changes externally (e.g., opening Edit modal or resetting Add modal)
  useEffect(() => {
    if (selectedStudent) {
      setQuery(
        `${selectedStudent.student_id} - ${selectedStudent.student_name} (${selectedStudent.department})`
      );
    } else if (!value) {
      setQuery('');
    }
  }, [selectedStudent, value]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmedQuery = query.trim();
  const canSearch = trimmedQuery.length >= 3;

  const filteredStudents = useMemo(() => {
    if (!canSearch) return [];
    const q = trimmedQuery.toLowerCase();
    return students.filter(
      (s) =>
        (s.student_id || '').toLowerCase().includes(q) ||
        (s.student_name || '').toLowerCase().includes(q)
    );
  }, [students, trimmedQuery, canSearch]);

  const handleInputChange = (e) => {
    const nextVal = e.target.value;
    setQuery(nextVal);
    if (value) onChange(''); // Clear selected student_id until a valid match is picked
    setIsOpen(true);
  };

  const handleSelect = (student) => {
    onChange(student.student_id);
    setQuery(`${student.student_id} - ${student.student_name} (${student.department})`);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    onChange('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          disabled={disabled}
          value={query}
          onFocus={() => !disabled && setIsOpen(true)}
          onChange={handleInputChange}
          placeholder="Type at least 3 letters of name or ID..."
          className="w-full border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A6DFF] disabled:bg-slate-100 disabled:text-slate-500"
        />
        {!disabled && query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            title="Clear selection"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Hidden input enforces native HTML required validation on student_id */}
      {required && (
        <input
          tabIndex={-1}
          autoComplete="off"
          required
          value={value || ''}
          onChange={() => {}}
          className="sr-only"
          aria-hidden="true"
        />
      )}

      {!disabled && isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto">
          {!canSearch ? (
            <div className="px-3.5 py-2.5 text-xs text-slate-500">
              Type at least <strong>3 characters</strong> of student name or ID to search...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="px-3.5 py-2.5 text-xs text-slate-400">
              No matching students found for "{trimmedQuery}".
            </div>
          ) : (
            filteredStudents.map((s) => {
              const isSelected = String(s.student_id) === String(value);
              return (
                <button
                  key={s.student_id}
                  type="button"
                  onClick={() => handleSelect(s)}
                  className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-blue-50 transition cursor-pointer ${
                    isSelected ? 'bg-blue-50/70 font-semibold text-[#1A6DFF]' : 'text-slate-700'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-slate-900">{s.student_id}</span> —{' '}
                    <span>{s.student_name}</span>
                    <span className="ml-1.5 text-xs text-slate-500">({s.department})</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#1A6DFF] shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}