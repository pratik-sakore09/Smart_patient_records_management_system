import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, ShieldCheck, Stethoscope, UserCheck, CheckCircle2, ArrowRight } from 'lucide-react';

const LoginModal = () => { // Modal Component (Role Switcher)
  const { isLoginModalOpen, setIsLoginModalOpen, availableRoles, currentUser, login } = useAuth(); // Context Hook
  const [selectedRoleId, setSelectedRoleId] = useState(currentUser?.id || 'doctor');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isLoginModalOpen) return null;

  const handleSelectRole = (rId) => {
    setSelectedRoleId(rId);
    setError('');
    const target = availableRoles.find(r => r.id === rId);
    if (target?.defaultPin) {
      setPin(target.defaultPin);
    }
  };

  const handleSubmit = async (e) => { // Form Submit Handler: Switch User Role
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const res = await login(selectedRoleId, pin); // Auth Context Login Call
    if (res.success) {
      setSuccessMsg('Role switched successfully');
      setTimeout(() => {
        setIsLoginModalOpen(false);
        setSuccessMsg('');
      }, 400);
    } else {
      setError(res.error || 'Invalid PIN entered.');
    }
  };

  const getRoleIcon = (roleName) => {
    if (roleName === 'Doctor') return <Stethoscope className="text-blue-600" size={20} />;
    if (roleName === 'Receptionist') return <UserCheck className="text-emerald-600" size={20} />;
    return <ShieldCheck className="text-purple-600" size={20} />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-gray-200">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
          <div>
            <h3 className="text-base font-bold">Switch User</h3>
            <p className="text-xs text-slate-400 mt-0.5">Select a staff profile</p>
          </div>
          <button 
            onClick={() => setIsLoginModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
              Staff Profiles
            </label>
            <div className="grid grid-cols-1 gap-2">
              {availableRoles.map((role) => {
                const isSelected = selectedRoleId === role.id;
                const isCurrent = currentUser?.id === role.id;

                return (
                  <div
                    key={role.id}
                    onClick={() => handleSelectRole(role.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-2xs border border-gray-100">
                        {getRoleIcon(role.role)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">{role.name}</span>
                          <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full ${
                            role.role === 'Doctor' ? 'bg-blue-100 text-blue-700' :
                            role.role === 'Receptionist' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-purple-100 text-purple-700'
                          }`}>
                            {role.role}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] text-gray-400 font-medium">
                              (Active)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{role.title || role.department}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PIN Input */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              PIN
            </label>
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-xl font-mono text-center tracking-widest text-base font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Error / Success messages */}
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium text-center">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-2.5 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-medium flex items-center justify-center gap-2">
              <CheckCircle2 size={15} /> {successMsg}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(false)}
              className="flex-1 py-2 px-3 border border-gray-300 text-gray-700 rounded-xl text-xs font-medium hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              Confirm & Switch <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
