import React from 'react';
import {
  Home,
  User,
  Users,
  UserCheck,
  ArrowLeftRight,
  BookOpen,
  CalendarCheck,
  FileCheck,
  Bell,
  BarChart2,
  BrainCircuit,
  Settings,
  LogOut,
} from 'lucide-react';

import collegeLogo from '../assets/logo.png';

const allNavItems = [
  { name: 'Dashboard', icon: Home, roles: ['admin', 'faculty'] },
  { name: 'My Profile', icon: User, roles: ['student'] },
  { name: 'Students', icon: Users, roles: ['admin', 'faculty'] },
  { name: 'Faculty', icon: UserCheck, roles: ['admin'] },
  { name: 'Transactions', icon: ArrowLeftRight, roles: ['admin'] },
  { name: 'Academics', icon: BookOpen, roles: ['admin', 'faculty', 'student'] },
  { name: 'Attendance', icon: CalendarCheck, roles: ['faculty', 'student'] },
  { name: 'Examinations', icon: FileCheck, roles: ['admin', 'faculty', 'student'] },
  { name: 'Notices', icon: Bell, roles: ['admin', 'faculty', 'student'] },
<<<<<<< HEAD
  { name: 'Reports', icon: BarChart2, roles: ['admin', 'faculty'] },
  { name: 'AI Analytics', icon: BrainCircuit, roles: ['admin', 'faculty', 'student'] },
=======
  { name: 'Reports', icon: BarChart2, roles: ['admin'] },
  { name: 'AI Analytics', icon: BrainCircuit, roles: ['faculty', 'student'] },
>>>>>>> origin/amit
];

export default function Sidebar({
  activeNav,
  setActiveNav,
  sidebarOpen,
  userRole = 'admin',
  onLogout,
}) {
  const visibleNavItems = allNavItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <aside
      className={`
        fixed
        top-0
        left-0
        z-40
        h-dvh
        bg-[#092147]
        text-white
        flex
        flex-col
        transition-all
        duration-300
        ease-in-out
        overflow-hidden
        shrink-0
        border-r
        border-white/10
        ${
          sidebarOpen
            ? 'translate-x-0 w-64'
            : '-translate-x-full md:translate-x-0 md:w-20'
        }
      `}
    >
      {/* College Logo and Header */}
      <div className="shrink-0">
        <div
          className={`
            px-4
            ${sidebarOpen ? 'py-5' : 'py-4'}
            flex
            flex-col
            items-center
            text-center
            border-b
            border-white/10
            transition-all
            duration-300
          `}
        >
          <div
            className={`
              ${sidebarOpen ? 'w-12 h-16 mb-3' : 'w-10 h-12 mb-0'}
              bg-amber-400/15
              border
              border-amber-400/40
              flex
              items-center
              justify-center
              shadow-inner
              overflow-hidden
              rounded-lg
              transition-all
              duration-300
            `}
          >
            <img
              src={collegeLogo}
              alt="College Logo"
              className="w-full h-full object-contain"
            />
          </div>

          {sidebarOpen && (
            <>
              <h1 className="font-bold text-lg tracking-wide text-white">
                B.B. College
              </h1>

              <p className="text-xs text-blue-200/80 mt-0.5">
                Management System
              </p>
            </>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav
        className="
          flex-1
          overflow-y-auto
          overflow-x-hidden
          px-3
          py-4
          space-y-1
          custom-sidebar-scrollbar
        "
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.name;

          return (
            <button
              key={item.name}
              type="button"
              title={!sidebarOpen ? item.name : undefined}
              onClick={() => setActiveNav(item.name)}
              className={`
                w-full
                flex
                items-center
                ${sidebarOpen ? 'gap-3.5 px-4' : 'justify-center px-2'}
                py-3
                rounded-xl
                text-sm
                font-medium
                transition-all
                duration-200
                cursor-pointer
                ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1A6DFF] to-[#2B82FF] text-white shadow-lg shadow-blue-950/50'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5 shrink-0" />

              {sidebarOpen && (
                <span className="whitespace-nowrap truncate">
                  {item.name}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="shrink-0 border-t border-white/10 p-3 sm:p-4">
        <button
          type="button"
          title={!sidebarOpen ? 'Logout' : undefined}
          onClick={onLogout}
          className={`
            w-full
            flex
            items-center
            ${sidebarOpen ? 'gap-3.5 px-4' : 'justify-center px-2'}
            py-3
            rounded-xl
            text-sm
            font-medium
            text-slate-300
            hover:bg-white/10
            hover:text-white
            transition-all
            duration-200
            cursor-pointer
          `}
        >
          <LogOut className="w-5 h-5 shrink-0" />

          {sidebarOpen && <span>Logout</span>}
        </button>

        {sidebarOpen && (
          <div className="mt-3 px-3 pb-1">
            <p className="font-serif italic text-xs sm:text-sm text-blue-100/80 leading-relaxed">
              Education Today...
              <br />
              A Better Tomorrow...
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}