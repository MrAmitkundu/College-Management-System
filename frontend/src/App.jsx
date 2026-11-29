import React, { useState, useEffect } from 'react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Footer from './components/Footer';

import DashboardView from './pages/DashboardView';
import StudentsView from './pages/StudentsView';
import FacultyView from './pages/FacultyView';
import TransactionsView from './pages/TransactionsView';
import ExaminationsView from './pages/ExaminationsView';
import NoticesView from './pages/NoticesView';
import ReportsView from './pages/ReportsView';
import AiAnalyticsView from './pages/AiAnalyticsView';
import SettingsView from './pages/SettingsView';
import ActivitiesView from './pages/ActivitiesView';

export default function App() {
  const [activeNav, setActiveNav] = useState('Dashboard');
  // Auto-collapse sidebar on screens narrower than 1280px (covers 125%/150% scaled laptops)
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1280);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderMainContent = () => {
    switch (activeNav) {
      case 'Dashboard':
        return <DashboardView onNavigate={setActiveNav} />;

      case 'Students':
        return <StudentsView />;

      case 'Faculty':
        return <FacultyView />;

      case 'Transactions':
        return <TransactionsView />;

      case 'Examinations':
        return <ExaminationsView />;

      case 'Notices':
        return <NoticesView />;

      case 'Reports':
        return <ReportsView />;

      case 'AI Analytics':
        return <AiAnalyticsView />;

      case 'Settings':
        return <SettingsView />;

      case 'Activities':
        return <ActivitiesView onNavigate={setActiveNav} />;

      default:
        return <DashboardView onNavigate={setActiveNav} />;
    }
  };

  return (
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

      {/* Fixed Sidebar */}
      <Sidebar
        activeNav={activeNav}
        setActiveNav={(nav) => {
          setActiveNav(nav);
          if (window.innerWidth < 768) setSidebarOpen(false);
        }}
        sidebarOpen={sidebarOpen}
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
            onNavigate={setActiveNav}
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
          "
        >
          {renderMainContent()}
        </main>

        {/* Footer */}
        <div className="shrink-0 w-full min-w-0">
          <Footer />
        </div>
      </div>
    </div>
  );
}