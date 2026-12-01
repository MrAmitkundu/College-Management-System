<<<<<<< HEAD

import React from 'react';

import {
  Home,
  Users,
  UserCheck,
  ArrowLeftRight,
=======
import React from 'react';
import {
  Home,
  User,
  Users,
  UserCheck,
  ArrowLeftRight,
  BookOpen,
  CalendarCheck,
>>>>>>> origin/amit
  FileCheck,
  Bell,
  BarChart2,
  BrainCircuit,
  Settings,
  LogOut,
} from 'lucide-react';

import collegeLogo from '../assets/logo.png';

<<<<<<< HEAD
const navItems = [
  { name: 'Dashboard', icon: Home },
  { name: 'Students', icon: Users },
  { name: 'Faculty', icon: UserCheck },
  { name: 'Transactions', icon: ArrowLeftRight },
  { name: 'Examinations', icon: FileCheck },
  { name: 'Notices', icon: Bell },
  { name: 'Reports', icon: BarChart2 },
  { name: 'AI Analytics', icon: BrainCircuit },
  { name: 'Settings', icon: Settings },
=======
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
<<<<<<< HEAD
}) {
=======
  userRole = 'admin',
  onLogout,
}) {
  const visibleNavItems = allNavItems.filter((item) =>
    item.roles.includes(userRole)
  );

>>>>>>> origin/amit
  return (
    <aside
      className={`
        fixed
        top-0
        left-0
<<<<<<< HEAD
        z-50
        ${sidebarOpen ? 'w-64' : 'w-20'}
        h-screen
=======
        z-40
        h-dvh
>>>>>>> origin/amit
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
<<<<<<< HEAD
=======
        ${
          sidebarOpen
            ? 'translate-x-0 w-64'
            : '-translate-x-full md:translate-x-0 md:w-20'
        }
>>>>>>> origin/amit
      `}
    >
      {/* College Logo and Header */}
      <div className="shrink-0">
<<<<<<< HEAD
        <div className="px-4 py-6 flex flex-col items-center text-center border-b border-white/10">
          <div
            className="
              w-12
              h-16
=======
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
>>>>>>> origin/amit
              bg-amber-400/15
              border
              border-amber-400/40
              flex
              items-center
              justify-center
<<<<<<< HEAD
              mb-3
              shadow-inner
              overflow-hidden
              rounded-lg
            "
=======
              shadow-inner
              overflow-hidden
              rounded-lg
              transition-all
              duration-300
            `}
>>>>>>> origin/amit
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
<<<<<<< HEAD
          py-5
=======
          py-4
>>>>>>> origin/amit
          space-y-1
          custom-sidebar-scrollbar
        "
      >
<<<<<<< HEAD
        {navItems.map((item) => {
=======
        {visibleNavItems.map((item) => {
>>>>>>> origin/amit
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
<<<<<<< HEAD
                ${sidebarOpen ? 'gap-3.5' : 'justify-center'}
                px-4
=======
                ${sidebarOpen ? 'gap-3.5 px-4' : 'justify-center px-2'}
>>>>>>> origin/amit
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
<<<<<<< HEAD
                <span className="whitespace-nowrap">
=======
                <span className="whitespace-nowrap truncate">
>>>>>>> origin/amit
                  {item.name}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
<<<<<<< HEAD
      <div className="shrink-0 border-t border-white/10 p-4">
        <button
          type="button"
          title={!sidebarOpen ? 'Logout' : undefined}
          onClick={() => alert('Logged out!')}
=======
      <div className="shrink-0 border-t border-white/10 p-3 sm:p-4">
        <button
          type="button"
          title={!sidebarOpen ? 'Logout' : undefined}
          onClick={onLogout}
>>>>>>> origin/amit
          className={`
            w-full
            flex
            items-center
<<<<<<< HEAD
            ${sidebarOpen ? 'gap-3.5' : 'justify-center'}
            px-4
=======
            ${sidebarOpen ? 'gap-3.5 px-4' : 'justify-center px-2'}
>>>>>>> origin/amit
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
>>>>>>> origin/amit
              Education Today...
              <br />
              A Better Tomorrow...
            </p>
          </div>
        )}
      </div>
    </aside>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/amit
