<<<<<<< HEAD

import React, { useState } from 'react';
=======
import React, { useState, useEffect, useCallback } from 'react';
>>>>>>> origin/amit

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Footer from './components/Footer';

<<<<<<< HEAD
=======
import LoginView from './pages/LoginView';
import StudentProfileView from './pages/StudentProfileView';
>>>>>>> origin/amit
import DashboardView from './pages/DashboardView';
import StudentsView from './pages/StudentsView';
import FacultyView from './pages/FacultyView';
import TransactionsView from './pages/TransactionsView';
<<<<<<< HEAD
=======
import AcademicsView from './pages/AcademicsView';
import AttendanceView from './pages/AttendanceView';
>>>>>>> origin/amit
import ExaminationsView from './pages/ExaminationsView';
import NoticesView from './pages/NoticesView';
import ReportsView from './pages/ReportsView';
import AiAnalyticsView from './pages/AiAnalyticsView';
<<<<<<< HEAD
import SettingsView from './pages/SettingsView';

export default function App() {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
=======
import ActivitiesView from './pages/ActivitiesView';

const AUTH_STORAGE_KEY = 'bb_college_auth_user';

if (typeof window !== 'undefined' && !window.__bbCollegeFetchWrapped) {
  window.__bbCollegeFetchWrapped = true;
  const originalFetch = window.fetch.bind(window);

  window.fetch = (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    const method = (
      init?.method ||
      (typeof input !== 'string' ? input?.method : 'GET') ||
      'GET'
    ).toUpperCase();

    if (url.includes('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      try {
        const saved = localStorage.getItem(AUTH_STORAGE_KEY);
        const user = saved ? JSON.parse(saved) : null;

        if (user) {
          const headers = new Headers(
            init.headers || (typeof input !== 'string' ? input.headers : undefined)
          );
          const actorName =
            user.name ||
            user.profile?.teacher_name ||
            user.profile?.student_name ||
            (user.role === 'admin' ? 'Admin' : '');
          const actorRole = user.role || '';

          if (actorName && !headers.has('X-Actor-Name')) {
            headers.set('X-Actor-Name', actorName);
          }
          if (actorRole && !headers.has('X-Actor-Role')) {
            headers.set('X-Actor-Role', actorRole);
          }
          if (user.id && !headers.has('X-Actor-Id')) {
            headers.set('X-Actor-Id', String(user.id));
          }

          return originalFetch(input, { ...init, headers });
        }
      } catch {
        // Ignore storage parse errors and proceed with original fetch
      }
    }

    return originalFetch(input, init);
  };
}

const ROLE_ALLOWED_NAVS = {
  admin: [
    'Dashboard',
    'Students',
    'Faculty',
    'Transactions',
    'Academics',
    'Examinations',
    'Notices',
    'Reports',
    'Settings',
    'Activities',
  ],
  faculty: [
    'Dashboard',
    'Students',
    'Academics',
    'Attendance',
    'Examinations',
    'Notices',
    'AI Analytics',
    'Activities',
  ],
  student: [
    'My Profile',
    'Academics',
    'Attendance',
    'Examinations',
    'Notices',
    'AI Analytics',
  ],
};

const NAV_TO_PATH = {
  Dashboard: '/dashboard',
  'My Profile': '/profile',
  Students: '/students',
  Faculty: '/faculty',
  Transactions: '/transactions',
  Academics: '/academics',
  Attendance: '/attendance',
  Examinations: '/examinations',
  Notices: '/notices',
  Reports: '/reports',
  'AI Analytics': '/ai-analytics',
  Activities: '/activities',
};

const PATH_TO_NAV = Object.fromEntries(
  Object.entries(NAV_TO_PATH).map(([nav, path]) => [path, nav])
);

const getDefaultNavForRole = (role) =>
  role === 'student' ? 'My Profile' : 'Dashboard';

const resolveAllowedNav = (pathname, role) => {
  const allowed = ROLE_ALLOWED_NAVS[role] || [];
  const normalized = pathname.replace(/\/+$/, '');
  const matchedNav = PATH_TO_NAV[normalized];
  if (matchedNav && allowed.includes(matchedNav)) {
    return matchedNav;
  }
  return getDefaultNavForRole(role);
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeNav, setActiveNavState] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      const parsedUser = saved ? JSON.parse(saved) : null;
      if (!parsedUser) return 'Dashboard';
      return resolveAllowedNav(window.location.pathname, parsedUser.role);
    } catch {
      return 'Dashboard';
    }
  });

  // Auto-collapse sidebar on screens narrower than 1280px (covers 125%/150% scaled laptops)
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1280);

  // Sync URL on initial load and whenever login state changes
  useEffect(() => {
    if (!currentUser) {
      if (window.location.pathname !== '/login') {
        window.history.replaceState({ page: 'login' }, '', '/login');
      }
      return;
    }

    const validNav = resolveAllowedNav(window.location.pathname, currentUser.role);
    setActiveNavState(validNav);
    const targetPath = NAV_TO_PATH[validNav];
    if (window.location.pathname !== targetPath) {
      window.history.replaceState({ nav: validNav }, '', targetPath);
    }
  }, [currentUser]);

  // Sync state when user clicks browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      if (!currentUser) {
        if (window.location.pathname !== '/login') {
          window.history.replaceState({ page: 'login' }, '', '/login');
        }
        return;
      }
      const validNav = resolveAllowedNav(window.location.pathname, currentUser.role);
      setActiveNavState(validNav);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentUser]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Unified navigation handler enforcing role permissions
  const handleNavigate = useCallback(
    (nav) => {
      if (!currentUser) return;
      const allowed = ROLE_ALLOWED_NAVS[currentUser.role] || [];
      const targetNav = allowed.includes(nav)
        ? nav
        : getDefaultNavForRole(currentUser.role);
      const targetPath = NAV_TO_PATH[targetNav];

      setActiveNavState(targetNav);

      if (window.location.pathname !== targetPath) {
        window.history.pushState({ nav: targetNav }, '', targetPath);
      }
    },
    [currentUser]
  );

  const handleLoginSuccess = (userPayload) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userPayload));
    setCurrentUser(userPayload);

    const defaultNav = getDefaultNavForRole(userPayload.role);
    setActiveNavState(defaultNav);
    window.history.pushState({ nav: defaultNav }, '', NAV_TO_PATH[defaultNav]);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentUser(null);
    window.history.pushState({ page: 'login' }, '', '/login');
  };

  const handleStudentProfileUpdated = useCallback((updatedProfile) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const nextUser = {
        ...prev,
        profile: updatedProfile,
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
      return nextUser;
    });
  }, []);

  // Show Login Page if no user is authenticated
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }
>>>>>>> origin/amit

  const renderMainContent = () => {
    switch (activeNav) {
      case 'Dashboard':
<<<<<<< HEAD
        return <DashboardView onNavigate={setActiveNav} />;

      case 'Students':
        return <StudentsView />;
=======
        return <DashboardView onNavigate={handleNavigate} />;

      case 'My Profile':
        return (
          <StudentProfileView
            student={currentUser.profile}
            onStudentUpdated={handleStudentProfileUpdated}
          />
        );

      case 'Students':
        return <StudentsView currentUser={currentUser} />;
>>>>>>> origin/amit

      case 'Faculty':
        return <FacultyView />;

      case 'Transactions':
        return <TransactionsView />;

<<<<<<< HEAD
      case 'Examinations':
        return <ExaminationsView />;

      case 'Notices':
        return <NoticesView />;
=======
      case 'Academics':
        return <AcademicsView currentUser={currentUser} />;

      case 'Attendance':
        return <AttendanceView currentUser={currentUser} />;

      case 'Examinations':
        return <ExaminationsView currentUser={currentUser} />;

      case 'Notices':
        return <NoticesView currentUser={currentUser} />;
>>>>>>> origin/amit

      case 'Reports':
        return <ReportsView />;

      case 'AI Analytics':
<<<<<<< HEAD
        return <AiAnalyticsView />;
=======
        return <AiAnalyticsView currentUser={currentUser} />;
>>>>>>> origin/amit

      case 'Settings':
        return <SettingsView />;

<<<<<<< HEAD
      default:
        return <DashboardView onNavigate={setActiveNav} />;
=======
      case 'Activities':
        return <ActivitiesView onNavigate={handleNavigate} />;

      default:
        return currentUser.role === 'student' ? (
          <StudentProfileView
            student={currentUser.profile}
            onStudentUpdated={handleStudentProfileUpdated}
          />
        ) : (
          <DashboardView onNavigate={handleNavigate} />
        );
>>>>>>> origin/amit
    }
  };

  return (
<<<<<<< HEAD
    <div className="min-h-screen overflow-hidden bg-[#F4F7FE] text-slate-800">
=======
    <div
      className="
        min-h-dvh
        w-full
        max-w-full
        overflow-x-clip
        bg-[#F4F7FE]
        text-slate-800
        text-sm
        sm:text-[15px]
        lg:text-base
        antialiased
      "
    >
      {/* Mobile Backdrop Overlay when sidebar is open on small screens */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}
>>>>>>> origin/amit

      {/* Fixed Sidebar */}
      <Sidebar
        activeNav={activeNav}
<<<<<<< HEAD
        setActiveNav={setActiveNav}
        sidebarOpen={sidebarOpen}
      />

      {/* Main Application */}
      <div
        className={`
          min-h-screen
          flex
          flex-col
          min-w-0
          transition-all
          duration-300
          ease-in-out
          ${
            sidebarOpen
              ? 'ml-64'
              : 'ml-20'
          }
        `}
      >

        {/* Header */}
        <div className="shrink-0">
          <Header
            onToggleSidebar={() =>
              setSidebarOpen((prev) => !prev)
            }
            onNavigate={setActiveNav}
          />
        </div>

        {/* Main Content */}
        <main
          className="
            flex-1
            min-h-[calc(100vh-200px)]
            min-w-0
            p-6
            overflow-x-hidden
=======
        setActiveNav={(nav) => {
          handleNavigate(nav);
          if (window.innerWidth < 768) setSidebarOpen(false);
        }}
        sidebarOpen={sidebarOpen}
        userRole={currentUser.role}
        onLogout={handleLogout}
      />

      {/* Main Application Wrapper */}
      <div
        className={`
          min-h-dvh
          flex
          flex-col
          min-w-0
          max-w-full
          transition-all
          duration-300
          ease-in-out
          ml-0
          ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'}
        `}
      >
        {/* Header */}
        <div className="shrink-0 w-full min-w-0">
          <Header
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            onNavigate={handleNavigate}
            currentUser={currentUser}
          />
        </div>

        {/* Main Content Area */}
        <main
          className="
            flex-1
            w-full
            max-w-[1600px]
            mx-auto
            min-w-0
            p-3
            sm:p-4
            lg:p-6
            overflow-x-clip
>>>>>>> origin/amit
          "
        >
          {renderMainContent()}
        </main>

<<<<<<< HEAD
        {/* Footer - Normal Flow */}
        <div className="shrink-0">
          <Footer />
        </div>

      </div>
    </div>
  );
}
=======
        {/* Footer */}
        <div className="shrink-0 w-full min-w-0">
          <Footer />
        </div>
      </div>
    </div>
  );
}
>>>>>>> origin/amit
