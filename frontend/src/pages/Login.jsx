import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, UserCheck, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

const Login = () => { // RBAC Login Page
  const navigate = useNavigate();
  const { availableRoles, login } = useAuth(); // Context Hook
  const [selectedRoleId, setSelectedRoleId] = useState('doctor');
  const [pin, setPin] = useState('1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const rolesList = availableRoles && availableRoles.length > 0 ? availableRoles : [
    {
      id: 'doctor',
      name: 'Dr. Pratik Sakore',
      role: 'Doctor',
      title: 'Cardiologist',
      department: 'Cardiology & Internal Medicine',
      defaultPin: '1234',
      avatar: 'DR',
      permissionsText: 'Patient consultations, diagnosis, prescriptions, and health analytics.'
    },
    {
      id: 'receptionist',
      name: 'Priya Sharma',
      role: 'Receptionist',
      title: 'Front Desk',
      department: 'Patient Admissions',
      defaultPin: '0000',
      avatar: 'REC',
      permissionsText: 'Patient registrations, search, and directory management.'
    },
    {
      id: 'admin',
      name: 'System Administrator',
      role: 'Administrator',
      title: 'Records Administrator',
      department: 'Hospital Administration',
      defaultPin: '9999',
      avatar: 'ADM',
      permissionsText: 'System settings, record archiving, and database management.'
    }
  ];

  const handleCardClick = (role) => {
    setSelectedRoleId(role.id);
    setPin(role.defaultPin || (role.id === 'doctor' ? '1234' : role.id === 'receptionist' ? '0000' : '9999'));
    setError('');
  };

  const handleLogin = async (e) => { // Form Submit Handler: Role Login
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    try { // Exception Handling
      const res = await login(selectedRoleId, pin); // Auth Context Login Call
      if (res.success) {
        navigate('/');
      } else {
        setError(res.error || 'Invalid PIN entered.');
      }
    } catch {
      setError('Login failed. Please check your PIN.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (rId, rPin) => {
    setSelectedRoleId(rId);
    setPin(rPin);
    setError('');
    setLoading(true);
    const res = await login(rId, rPin);
    if (res.success) {
      navigate('/');
    } else {
      setError('Login failed');
    }
    setLoading(false);
  };

  const getRoleIcon = (roleName) => {
    if (roleName === 'Doctor') return <Stethoscope className="text-blue-600" size={24} />;
    if (roleName === 'Receptionist') return <UserCheck className="text-emerald-600" size={24} />;
    return <ShieldCheck className="text-purple-600" size={24} />;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="max-w-3xl w-full space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
            SmartClinic Portal
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Staff Login
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Select your account to access the patient record system
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-white text-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl border border-gray-100 space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Choose Profile</h2>
          </div>

          {/* Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {rolesList.map((r) => {
              const isSelected = selectedRoleId === r.id;
              const cardColor = isSelected
                ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-500'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50';

              return (
                <div
                  key={r.id}
                  onClick={() => handleCardClick(r)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${cardColor}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2 bg-white rounded-lg shadow-2xs border border-gray-100">
                        {getRoleIcon(r.role)}
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        r.role === 'Doctor' ? 'bg-blue-100 text-blue-700' :
                        r.role === 'Receptionist' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {r.role}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">{r.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{r.title}</p>
                    </div>

                    <p className="text-xs text-slate-600 leading-normal">
                      {r.permissionsText}
                    </p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    {isSelected ? (
                      <span className="text-blue-600 font-medium flex items-center gap-1 text-xs">
                        <CheckCircle2 size={13} /> Selected
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Click to select</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* PIN Input Form */}
          <form onSubmit={handleLogin} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                PIN
              </label>
              <input
                type="password"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl font-mono text-center tracking-widest text-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium flex items-center justify-center gap-2">
                <AlertCircle size={15} /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          {/* Quick Sign In options */}
          <div className="border-t border-gray-100 pt-3">
            <p className="text-xs text-slate-400 text-center mb-2">
              Quick Sign In
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => quickLogin('doctor', '1234')}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Dr. Pratik (Doctor)
              </button>
              <button
                type="button"
                onClick={() => quickLogin('receptionist', '0000')}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Priya (Receptionist)
              </button>
              <button
                type="button"
                onClick={() => quickLogin('admin', '9999')}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Administrator
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500">
          SmartClinic Patient Record Management
        </div>

      </div>
    </div>
  );
};

export default Login;
