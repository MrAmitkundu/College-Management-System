import React, { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Lock,
  User,
  IdCard,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import collegeLogo from '../assets/logo.png';
import { LOCAL_ADMINS } from '../config/adminCredentials';

const API_BASE = 'http://127.0.0.1:8000/api';

const ROLES = [
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'faculty', label: 'Faculty', icon: UserCheck },
  { id: 'student', label: 'Student', icon: GraduationCap },
];

export default function LoginView({ onLoginSuccess }) {
  const [selectedRole, setSelectedRole] = useState('admin');

  // Admin fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Faculty / Student ID field
  const [memberId, setMemberId] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleSwitch = (roleId) => {
    setSelectedRole(roleId);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 1. Local Admin Verification
    if (selectedRole === 'admin') {
      const cleanUser = username.trim().toLowerCase();
      const matchedAdmin = LOCAL_ADMINS.find(
        (acc) =>
          acc.username.toLowerCase() === cleanUser && acc.password === password
      );

      if (!matchedAdmin) {
        setError('Invalid admin username or password.');
        return;
      }

      onLoginSuccess({
        role: 'admin',
        name: matchedAdmin.name,
        roleLabel: matchedAdmin.roleLabel || 'Admin',
        username: matchedAdmin.username,
      });
      return;
    }

    // 2. Database Verification for Faculty & Student
    const cleanId = memberId.trim();
    if (!cleanId) {
      setError(
        selectedRole === 'faculty'
          ? 'Please enter your Faculty ID.'
          : 'Please enter your Student ID.'
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole,
          id: cleanId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || 'Verification failed. Please check your ID.');
        setLoading(false);
        return;
      }

      if (selectedRole === 'faculty') {
        onLoginSuccess({
          role: 'faculty',
          name: data.user.teacher_name,
          roleLabel: data.user.designation || 'Faculty',
          id: data.user.faculty_id,
          profile: data.user,
        });
      } else {
        onLoginSuccess({
          role: 'student',
          name: data.user.student_name,
          roleLabel: `${data.user.department || 'Student'} • ${data.user.semester || ''} Sem`.trim(),
          id: data.user.student_id,
          profile: data.user,
        });
      }
    } catch (err) {
      setError('Unable to connect to the server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#061631] via-[#092147] to-[#10346e] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/80">
        {/* Top College Banner */}
        <div className="bg-[#092147] px-6 py-7 text-center text-white border-b border-white/10">
          <div className="w-16 h-20 mx-auto mb-3 bg-amber-400/15 border border-amber-400/40 rounded-xl flex items-center justify-center p-1.5 shadow-inner">
            <img
              src={collegeLogo}
              alt="B.B. College Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-xl font-bold tracking-wide">B.B. College</h1>
          <p className="text-xs text-blue-200/80 mt-0.5">
            College Management System Portal
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="p-6 sm:p-7">
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-xl mb-6">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSwitch(role.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A6DFF] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedRole === 'admin' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Admin Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter admin username"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF] focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A6DFF] focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  {selectedRole === 'faculty' ? 'Faculty ID' : 'Student ID'}
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                    placeholder={
                      selectedRole === 'faculty'
                        ? 'e.g. FAC_001'
                        : 'e.g. STU_001'
                    }
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-[#1A6DFF] focus:border-transparent"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  {selectedRole === 'faculty'
                    ? 'Enter your registered Faculty ID to access your portal.'
                    : 'Enter your registered Student ID to view your profile & academics.'}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1A6DFF] to-[#2B82FF] hover:from-[#155ce0] hover:to-[#1f72eb] text-white font-semibold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {loading
                  ? 'Verifying...'
                  : `Login as ${
                      selectedRole === 'admin'
                        ? 'Admin'
                        : selectedRole === 'faculty'
                        ? 'Faculty'
                        : 'Student'
                    }`}
              </span>
            </button>
          </form>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200/70 text-center">
          <p className="font-serif italic text-xs text-slate-500">
            Education Today... A Better Tomorrow...
          </p>
        </div>
      </div>
    </div>
  );
}