import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, AlertTriangle, Search, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatsCard from '../components/StatsCard';
import PatientTable from '../components/PatientTable';
import { getStats, getPatients } from '../api/api';

const Dashboard = () => { // Main Dashboard Page
  const [stats, setStats] = useState(null); // State Hook
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { // Effect Hook: Fetch Dashboard Report Data
    const fetchData = async () => {
      try { // Exception Handling
        const [statsData, patientsData] = await Promise.all([ // Parallel Async API Calls
          getStats(),
          getPatients()
        ]);
        setStats(statsData);
        // Get 5 most recent active patients
        const activeOnly = patientsData.filter(p => p.isActive !== false && p.status !== 'Inactive');
        setRecentPatients(activeOnly.slice(0, 5));
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500">Overview of patient records and system status</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => navigate('/patients')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Search size={18} />
            Search Patient
          </button>
          <button 
            onClick={() => navigate('/patients/add')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} />
            Add Patient
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Patients" 
          value={stats?.totalPatients || 0} 
          icon={Users} 
          colorClass="bg-blue-500" 
        />
        <StatsCard 
          title="Active Patients" 
          value={stats?.activePatients || 0} 
          icon={UserCheck} 
          colorClass="bg-green-500" 
        />
        <StatsCard 
          title="Inactive Patients" 
          value={stats?.inactivePatients || 0} 
          icon={UserX} 
          colorClass="bg-gray-500" 
        />
        <StatsCard 
          title="Critical Risk" 
          value={stats?.criticalPatients || 0} 
          icon={AlertTriangle} 
          colorClass="bg-red-500" 
          subtitle="Needs immediate attention"
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Recent Patients</h2>
          <button 
            onClick={() => navigate('/patients')}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View All
          </button>
        </div>
        <PatientTable patients={recentPatients} />
      </div>
    </div>
  );
};

export default Dashboard;
