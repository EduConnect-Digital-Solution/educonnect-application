import React from 'react';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import StudentLayout from '../StudentDashboard/components/layout/StudentLayout.jsx';
import TeacherLayout from '../TeacherDashboard/components/layout/TeacherLayout.jsx';
import ParentLayout from '../ParentDashboard/components/layout/ParentLayout.jsx';
import AdminLayout from '../AdminDashboard/components/layout/AdminLayout.jsx';
import NoticeBoardView from './NoticeBoardView.jsx';

const LAYOUTS = {
  student: StudentLayout,
  teacher: TeacherLayout,
  parent: ParentLayout,
  admin: AdminLayout
};

const NoticeBoardPage = () => {
  const { user } = useAuth();
  const Layout = LAYOUTS[user?.role] || StudentLayout;
  return (
    <Layout>
      <NoticeBoardView />
    </Layout>
  );
};

export default NoticeBoardPage;
