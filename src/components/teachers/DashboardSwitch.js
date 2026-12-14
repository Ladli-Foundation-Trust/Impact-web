'use client';

// /dashboard: teachers (Teach for Impact) get the teacher dashboard,
// everyone else the learner / ambassador one.
import { useAuth } from '@/components/AuthProvider';
import Dashboard from '@/components/Dashboard';
import TeacherDashboard from '@/components/teachers/TeacherDashboard';

export default function DashboardSwitch() {
  const { user } = useAuth();
  return user?.teacher?.status ? <TeacherDashboard /> : <Dashboard />;
}
