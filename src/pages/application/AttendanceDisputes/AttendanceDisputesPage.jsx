import React from 'react';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import TeacherLayout from '../TeacherDashboard/components/layout/TeacherLayout.jsx';
import AdminLayout from '../AdminDashboard/components/layout/AdminLayout.jsx';
import AttendanceDisputesView from './AttendanceDisputesView.jsx';

const LAYOUTS = { teacher: TeacherLayout, admin: AdminLayout };

const AttendanceDisputesPage = () => {
  const { user } = useAuth();
  const Layout = LAYOUTS[user?.role] || TeacherLayout;
  return <Layout><AttendanceDisputesView /></Layout>;
};

export default AttendanceDisputesPage;
