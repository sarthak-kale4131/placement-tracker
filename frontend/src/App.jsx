import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import JimmieAssistant from './components/Jimmie/JimmieAssistant';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import Companies from './pages/student/Companies';
import Applications from './pages/student/Applications';
import Leaderboard from './pages/student/Leaderboard';
import Stories from './pages/student/Stories';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterApplications from './pages/recruiter/RecruiterApplications';
import PostJob from './pages/recruiter/PostJob';
import MatchedStudents from './pages/recruiter/MatchedStudents';
import AdminDashboard from './pages/admin/AdminDashboard';
import AtRiskStudents from './pages/admin/AtRiskStudents';
import ManageUsers from './pages/admin/ManageUsers';

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'student') return <StudentDashboard />;
  if (user.role === 'recruiter') return <RecruiterDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <StudentDashboard />;
}

function AppLayout({ children }) {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      {children}
      {user && <JimmieAssistant />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
            <Route path="/companies" element={<ProtectedRoute><Companies /></ProtectedRoute>} />
            <Route path="/applications" element={<ProtectedRoute allowedRoles={['student']}><Applications /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/stories" element={<ProtectedRoute><Stories /></ProtectedRoute>} />
            <Route path="/post-job" element={<ProtectedRoute allowedRoles={['recruiter', 'admin']}><PostJob /></ProtectedRoute>} />
            <Route path="/applications-received" element={<ProtectedRoute allowedRoles={['recruiter', 'admin']}><RecruiterApplications /></ProtectedRoute>} />
            <Route path="/students" element={<ProtectedRoute allowedRoles={['recruiter', 'admin']}><MatchedStudents /></ProtectedRoute>} />
            <Route path="/at-risk" element={<ProtectedRoute allowedRoles={['admin']}><AtRiskStudents /></ProtectedRoute>} />
            <Route path="/manage-users" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AppLayout>
      </AuthProvider>
    </BrowserRouter>
  );
}
