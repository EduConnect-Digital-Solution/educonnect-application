import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, ClipboardList, Users, User, Settings, Megaphone, CreditCard, MessageCircle, FileText, LogOut, Menu, X, Sparkles
} from 'lucide-react';
import { Header } from '../../../dashboardUtilities.jsx';
import { useAuth } from '../../../../../contexts/AuthContext.jsx';
import MobileBrandLogo from '../../../../../components/MobileBrandLogo.jsx';
import { Images } from '../../../../../components/images.jsx';
import { Avatar } from '../../../../../components/patterns/index.js';
import { getStudentIdentity } from '../../services/studentAPIs.js';

const NAV = [
  { name: 'Dashboard', icon: LayoutDashboard, link: '/dashboard/student' },
  { name: 'My Academics', icon: BookOpen, link: '/dashboard/student/academics' },
  { name: 'Assignments & Submissions', icon: ClipboardList, link: '/dashboard/student/assignments' },
  { name: "Teacher's Directory", icon: Users, link: '/dashboard/student/teachers' },
  { name: 'Messages', icon: MessageCircle, link: '/dashboard/messages' },
  { name: 'Notice Board', icon: Megaphone, link: '/dashboard/student/notices' },
  { name: 'Fees', icon: CreditCard, link: '/dashboard/student/fees' },
  { name: 'Report Cards', icon: FileText, link: '/dashboard/student/report-cards' },
  { name: 'Student Profile', icon: User, link: '/dashboard/student/profile' },
  { name: 'AI Lab', icon: Sparkles, link: '/dashboard/student/ai-lab' },
  { name: 'Account Security & Settings', icon: Settings, link: '/dashboard/student/settings' }
];

const StudentLayout = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [identity, setIdentity] = useState(null);
  const location = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    let alive = true;
    getStudentIdentity().then((data) => { if (alive) setIdentity(data); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const displayName = identity?.fullName || user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Student';
  const avatar = identity?.avatarUrl || user?.profileImage;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950">
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 h-14 flex items-center gap-3 px-4 bg-white border-b border-gray-200 dark:bg-slate-900 dark:border-slate-800">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 -ml-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800">
          <Menu className="w-5 h-5" />
        </button>
        <MobileBrandLogo />
      </div>

      {open && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col h-screen transition-transform duration-300 lg:translate-x-0 lg:sticky lg:top-0 dark:bg-slate-900 dark:border-slate-800 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 shrink-0 dark:border-slate-800">
          <img src={Images.main_logo} alt="EduConnect" className="h-10 w-auto" />
          <button onClick={() => setOpen(false)} className="lg:hidden text-gray-500 p-2" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.link}
                to={item.link}
                end={item.link === '/dashboard/student'}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={18} />
                <span className="leading-tight">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Avatar name={displayName} src={avatar} size={32} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-gray-800 truncate dark:text-slate-100">{displayName}</p>
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Student</p>
            </div>
          </div>
          <p className="text-[11px] text-gray-400">
            Last login: {(identity?.lastLoginAt || user?.lastLoginAt) ? new Date(identity?.lastLoginAt || user.lastLoginAt).toLocaleString() : 'Today'}
          </p>
          <button onClick={logout} className="mt-3 flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-700">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:ml-64 pt-14 lg:pt-0">
        <Header />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default StudentLayout;
