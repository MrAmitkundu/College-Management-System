import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Clock,
  ArrowLeft,
  Search,
  Filter,
  Users,
  FileText,
  CreditCard,
  Bell,
  Calendar,
  Activity,
  AlertCircle,
  RefreshCw,
  BookOpen,
  ClipboardCheck,
  UserCheck,
} from 'lucide-react';

const ACTIVITIES_API_URL = 'http://127.0.0.1:8000/api/activities/';

export default function ActivitiesView({ onNavigate }) {
  const [activitiesList, setActivitiesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(ACTIVITIES_API_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch activities (${response.status})`);
      }

      const data = await response.json();
      setActivitiesList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Activities fetch error:', err);
      setError(err.message || 'Unable to load activities from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const getActivityCategory = (item) => {
    if (item.category) return item.category;
    const text = String(item.text || '').toLowerCase();
    if (text.includes('attendance') || text.includes('session')) {
      return 'Attendance';
    }
    if (text.includes('marks') || text.includes('internship') || text.includes('academic')) {
      return 'Academics';
    }
    if (text.includes('student') || text.includes('admission') || text.includes('enrolled')) {
      return 'Students';
    }
    if (text.includes('fee') || text.includes('payment') || text.includes('transaction')) {
      return 'Transactions';
    }
    if (text.includes('notice') || text.includes('announcement')) {
      return 'Notices';
    }
    if (text.includes('exam') || text.includes('schedule') || text.includes('result')) {
      return 'Examinations';
    }
    if (text.includes('faculty') || text.includes('teacher') || text.includes('professor')) {
      return 'Faculty';
    }
    return 'General';
  };

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'Students':
        return {
          icon: Users,
          style: 'bg-blue-50 text-blue-600 border-blue-100',
          dot: 'bg-blue-600',
        };
      case 'Faculty':
        return {
          icon: UserCheck,
          style: 'bg-cyan-50 text-cyan-700 border-cyan-100',
          dot: 'bg-cyan-600',
        };
      case 'Transactions':
        return {
          icon: CreditCard,
          style: 'bg-amber-50 text-amber-600 border-amber-100',
          dot: 'bg-amber-500',
        };
      case 'Academics':
        return {
          icon: BookOpen,
          style: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          dot: 'bg-indigo-600',
        };
      case 'Attendance':
        return {
          icon: ClipboardCheck,
          style: 'bg-teal-50 text-teal-600 border-teal-100',
          dot: 'bg-teal-600',
        };
      case 'Notices':
        return {
          icon: Bell,
          style: 'bg-purple-50 text-purple-600 border-purple-100',
          dot: 'bg-purple-600',
        };
      case 'Examinations':
        return {
          icon: Calendar,
          style: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          dot: 'bg-emerald-600',
        };
      default:
        return {
          icon: FileText,
          style: 'bg-slate-100 text-slate-600 border-slate-200',
          dot: 'bg-[#1464F6]',
        };
    }
  };

  const enrichedActivities = useMemo(() => {
    return activitiesList.map((item, idx) => ({
      ...item,
      id: item.activity_id ?? item.id ?? idx + 1,
      resolvedCategory: getActivityCategory(item),
    }));
  }, [activitiesList]);

  const categories = [
    'All',
    'Students',
    'Faculty',
    'Transactions',
    'Academics',
    'Attendance',
    'Notices',
    'Examinations',
    'General',
  ];

  const filteredActivities = useMemo(() => {
    return enrichedActivities.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.resolvedCategory === selectedCategory;
      const matchesSearch = String(item.text || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());
      return matchesCategory && matchesSearch;
    });
  }, [enrichedActivities, selectedCategory, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('Dashboard')}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#1464F6] transition cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#1464F6]" />
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">
                All Recent Activities
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete system audit trail and recent updates across B.B. College
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchActivities}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 text-[#1464F6]">
            {filteredActivities.length}{' '}
            {filteredActivities.length === 1 ? 'Activity' : 'Activities'}
          </span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activities..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#1464F6] focus:bg-white transition"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          <Filter className="w-4 h-4 text-slate-400 mr-1 shrink-0" />
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#1464F6] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-14 rounded-xl bg-slate-50 animate-pulse border border-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              Unable to load activities
            </p>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
            <button
              type="button"
              onClick={fetchActivities}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1464F6] text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-12 text-center">
            <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No matching activities found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {activitiesList.length === 0
                ? 'No activities have been recorded in the database yet.'
                : 'Try adjusting your search query or category filter.'}
            </p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[9px] before:top-3 before:bottom-3 before:w-[2px] before:bg-blue-100">
            {filteredActivities.map((item) => {
              const badge = getCategoryBadge(item.resolvedCategory);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={item.id}
                  className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-100 hover:border-blue-100 hover:bg-slate-50/60 transition"
                >
                  {/* Timeline Dot */}
                  <span
                    className={`w-3 h-3 rounded-full ${badge.dot} ring-4 ring-white absolute -left-[22px] top-4 sm:top-1/2 sm:-translate-y-1/2`}
                  />

                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 ${badge.style}`}
                    >
                      <BadgeIcon className="w-3 h-3" />
                      {item.resolvedCategory}
                    </span>

                    <p className="text-xs sm:text-sm font-medium text-slate-700">
                      {item.text}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0 pl-1 sm:pl-0">
                    {item.performed_by && (
                      <span className="hidden md:inline text-[11px] text-slate-400">
                        by {item.performed_by}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{item.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}