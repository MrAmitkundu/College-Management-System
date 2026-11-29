import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { activities } from '../data/mockData';

export default function ActivitiesView({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Infer category if not explicitly provided in mockData
  const getActivityCategory = (item) => {
    if (item.category) return item.category;
    const text = String(item.text || '').toLowerCase();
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
      case 'Transactions':
        return {
          icon: CreditCard,
          style: 'bg-amber-50 text-amber-600 border-amber-100',
          dot: 'bg-amber-500',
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
    return (activities || []).map((item, idx) => ({
      ...item,
      id: item.id ?? idx + 1,
      resolvedCategory: getActivityCategory(item),
    }));
  }, []);

  const categories = ['All', 'Students', 'Transactions', 'Notices', 'Examinations', 'Faculty', 'General'];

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
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center">
            <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No matching activities found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Try adjusting your search query or category filter.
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

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0 pl-1 sm:pl-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{item.time}</span>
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