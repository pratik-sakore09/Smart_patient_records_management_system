import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/PatientList';
import AddPatient from './pages/AddPatient';
import PatientDashboard from './pages/PatientDashboard';
import AddVisit from './pages/AddVisit';
import AddMedicine from './pages/AddMedicine';
import Login from './pages/Login';

function ProtectedApp() { // Protected Route Guard (RBAC)
  const { currentUser } = useAuth(); // Custom Context Hook

  // If not logged in, redirect to login page
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/patients/add" element={<AddPatient />} />
        <Route path="/patients/:uhid" element={<PatientDashboard />} />
        <Route path="/patients/:uhid/add-visit" element={<AddVisit />} />
        <Route path="/patients/:uhid/add-medicine" element={<AddMedicine />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <Router> {/* Client-Side Router */}
      <AuthProvider> {/* Global Auth Context Provider */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<ProtectedApp />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
