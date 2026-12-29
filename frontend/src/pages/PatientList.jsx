import { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PatientTable from '../components/PatientTable';
import { getPatients, searchPatients } from '../api/api';

const PatientList = () => { // Search & Filter Directory Page
  const [patients, setPatients] = useState([]); // State Hook
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [statusFilter, setStatusFilter] = useState('active'); // 'active', 'inactive', 'all'
  const navigate = useNavigate();

  const fetchPatients = async () => { // Database Fetch & Search Function
    setLoading(true);
    try { // Exception Handling
      if (searchQuery.trim() === '') {
        const data = await getPatients(); // API Call: Fetch All Patients
        setPatients(data);
      } else {
        const data = await searchPatients(searchQuery, searchType);
        setPatients(data);
      }
    } catch (error) {
      console.error("Error fetching patients", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { // Effect Hook: Re-fetch when search changes
    fetchPatients();
  }, [searchQuery, searchType]);

  const filteredPatients = patients.filter(p => { // Array Filter: Active / Inactive Records
    const isActive = p.isActive !== false && p.status !== 'Inactive';
    if (statusFilter === 'active') return isActive;
    if (statusFilter === 'inactive') return !isActive;
    return true; // 'all'
  });

  const activeCount = patients.filter(p => p.isActive !== false && p.status !== 'Inactive').length;
  const inactiveCount = patients.length - activeCount;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
          <p className="text-slate-500">Manage and browse patient health records</p>
        </div>
        <button 
          onClick={() => navigate('/patients/add')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} />
          Add Patient
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex border-b border-gray-200 gap-2">
        <button
          onClick={() => setStatusFilter('active')}
          className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            statusFilter === 'active'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Active Records
          <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 font-semibold">
            {activeCount}
          </span>
        </button>
        <button
          onClick={() => setStatusFilter('inactive')}
          className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            statusFilter === 'inactive'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Deactivated / Deleted
          <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700 font-semibold">
            {inactiveCount}
          </span>
        </button>
        <button
          onClick={() => setStatusFilter('all')}
          className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            statusFilter === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All Records
          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600 font-semibold">
            {patients.length}
          </span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg"
          >
            <option value="name">By Name</option>
            <option value="uhid">By UHID</option>
            <option value="phone">By Phone</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <PatientTable patients={filteredPatients} />
      )}
    </div>
  );
};

export default PatientList;
