import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import Login from './pages/Login';
import AdminLayout from './layouts/AdminLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminDashboard from './pages/admin/Dashboard';
import ManageSports from './pages/admin/ManageSports';
import ManageVenues from './pages/admin/ManageVenues';
import SlotManagement from './pages/admin/SlotManagement';
import AdminBookings from './pages/admin/Bookings';
import TournamentManagement from './pages/admin/TournamentManagement';
import Analytics from './pages/admin/Analytics';
import StudentDashboard from './pages/student/Dashboard';
import BookSlot from './pages/student/BookSlot';
import MyBookings from './pages/student/MyBookings';

// Protected Route Component
const ProtectedRoute = ({ 
  children, 
  allowedRole 
}: { 
  children: React.ReactNode; 
  allowedRole: 'student' | 'admin' 
}) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />
          ) : (
            <Login />
          )
        } 
      />
      
      {/* Admin Routes */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="sports" element={<ManageSports />} />
        <Route path="venues" element={<ManageVenues />} />
        <Route path="slots" element={<SlotManagement />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="tournaments" element={<TournamentManagement />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>
      
      {/* Student Routes */}
      <Route 
        path="/student" 
        element={
          <ProtectedRoute allowedRole="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="book" element={<BookSlot />} />
        <Route path="bookings" element={<MyBookings />} />
      </Route>
      
      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
