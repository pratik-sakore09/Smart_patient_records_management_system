import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Activity, Pill, User, Heart, AlertTriangle, Building2, Stethoscope, Calendar, FileText, Lock } from 'lucide-react';
import { getPatientDashboard, deletePatient, updatePatient } from '../api/api';
import { useAuth } from '../context/AuthContext';
import VitalCard from '../components/VitalCard';
import RiskGauge from '../components/RiskGauge';
import StatusBadge from '../components/StatusBadge';

const PatientDashboard = () => { // Patient Health Dashboard (with Role-Gated Actions)
  const { uhid } = useParams(); // URL Param Hook
  const navigate = useNavigate();
  const { currentUser, isDoctor, isReceptionist, isAdmin, setIsLoginModalOpen } = useAuth(); // RBAC Context Hook
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { // Effect Hook: Load Patient Dashboard Report
    const fetchDashboard = async () => {
      try { // Exception Handling
        const dashboardData = await getPatientDashboard(uhid); // API Call: Fetch Dashboard Data
        setData(dashboardData);
      } catch (err) {
        setError('Failed to load patient dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [uhid]);

  const handleDelete = async () => { // Soft-Delete Handler (Admin Only)
    if (window.confirm('Are you sure you want to deactivate this patient?')) {
      try {
        await deletePatient(uhid);
        navigate('/patients');
      } catch (err) {
        alert('Failed to delete patient');
      }
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (error || !data) return <div className="p-8 text-center text-red-500">{error || 'No data available'}</div>;

  const { patient, riskProfile, latestVitals, visitHistory, activeMedicines } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start gap-4">
        <div className="flex items-center gap-6">
          <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold shrink-0">
            {patient.name?.charAt(0) || '?'}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
              <StatusBadge status={patient.status} />
            </div>
            <p className="text-slate-500 mt-1">
              UHID: <span className="font-mono font-medium">{patient.uhid}</span> • {patient.age} yrs • {patient.gender} • Blood: {patient.bloodGroup}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <button 
            onClick={() => navigate(`/patients/${uhid}/add-visit`)} 
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm font-medium transition-colors shadow-2xs"
          >
            <Activity size={16} /> Add Visit
          </button>

          {isReceptionist ? (
            <button 
              onClick={() => {
                alert('Access Denied: Doctor authorization required to prescribe medicines.');
                setIsLoginModalOpen(true);
              }}
              className="px-4 py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-slate-200 transition-colors"
              title="Prescription restricted to Doctor"
            >
              <Lock size={15} /> Add Medicine
              <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-semibold">Doctor Only</span>
            </button>
          ) : (
            <button 
              onClick={() => navigate(`/patients/${uhid}/add-medicine`)} 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-xs shadow-blue-500/20"
            >
              <Pill size={16} /> Add Medicine
            </button>
          )}

          {patient.isActive !== false && patient.status !== 'Inactive' ? (
            isAdmin ? (
              <button 
                onClick={handleDelete} 
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 text-sm font-medium transition-colors"
              >
                Deactivate
              </button>
            ) : (
              <button 
                onClick={() => {
                  alert('Access Denied: Administrator authorization required to deactivate records.');
                  setIsLoginModalOpen(true);
                }}
                className="px-4 py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-slate-200 transition-colors"
                title="Deactivation restricted to Administrator"
              >
                <Lock size={15} /> Deactivate
                <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-semibold">Admin Only</span>
              </button>
            )
          ) : (
            isAdmin ? (
              <button 
                onClick={async () => {
                  await updatePatient(uhid, { isActive: true });
                  window.location.reload();
                }} 
                className="px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-sm font-medium transition-colors"
              >
                Reactivate Patient
              </button>
            ) : (
              <button 
                onClick={() => {
                  alert('Access Denied: Administrator authorization required to reactivate records.');
                  setIsLoginModalOpen(true);
                }}
                className="px-4 py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-slate-200 transition-colors"
                title="Reactivation restricted to Administrator"
              >
                <Lock size={15} /> Reactivate
                <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-semibold">Admin Only</span>
              </button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><User size={20}/> Personal & Lifestyle</h3>
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div><span className="text-gray-500 block">Phone</span><span className="font-medium">{patient.phone || patient.contact}</span></div>
              <div><span className="text-gray-500 block">Emergency</span><span className="font-medium">{patient.emergencyContact}</span></div>
              <div><span className="text-gray-500 block">Smoker</span><span className="font-medium">{patient.lifestyle?.smoker ? 'Yes' : 'No'}</span></div>
              <div><span className="text-gray-500 block">Exercise</span><span className="font-medium">{patient.lifestyle?.exercise ? 'Yes' : 'No'}</span></div>
              <div><span className="text-gray-500 block">Alcohol</span><span className="font-medium">{patient.lifestyle?.alcohol ? 'Yes' : 'No'}</span></div>
              <div><span className="text-gray-500 block">Family Heart Hx</span><span className="font-medium">{patient.lifestyle?.familyHeartHistory ? 'Yes' : 'No'}</span></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><AlertTriangle size={20} className="text-red-500"/> Allergies</h3>
            <div className="flex flex-wrap gap-2">
              {patient.allergies?.length > 0 ? (
                patient.allergies.map(a => <span key={a} className="px-3 py-1 bg-red-50 text-red-700 border border-red-100 rounded-full text-sm font-medium">{a}</span>)
              ) : (
                <span className="text-gray-500 text-sm">No known allergies</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Heart size={20}/> Risk Assessment</h3>
            {riskProfile ? (
              <RiskGauge score={riskProfile.score} factors={riskProfile.factors} />
            ) : (
              <p className="text-gray-500 text-sm">No visit data available for risk calculation. Add a visit first.</p>
            )}
          </div>
        </div>
      </div>

      {/* Latest Vitals */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Activity size={20}/> Latest Vitals</h3>
        {latestVitals ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <VitalCard name="BP Systolic" value={latestVitals.bpSystolic?.value ?? '--'} status={latestVitals.bpSystolic?.status || 'NORMAL'} range="90-120" unit="mmHg" />
            <VitalCard name="BP Diastolic" value={latestVitals.bpDiastolic?.value ?? '--'} status={latestVitals.bpDiastolic?.status || 'NORMAL'} range="60-80" unit="mmHg" />
            <VitalCard name="Blood Sugar" value={latestVitals.bloodSugar?.value ?? '--'} status={latestVitals.bloodSugar?.status || 'NORMAL'} range="70-110" unit="mg/dL" />
            <VitalCard name="Heart Rate" value={latestVitals.heartRate?.value ?? '--'} status={latestVitals.heartRate?.status || 'NORMAL'} range="60-100" unit="bpm" />
            <VitalCard name="Temperature" value={latestVitals.temperature?.value ?? '--'} status={latestVitals.temperature?.status || 'NORMAL'} range="97-99" unit="°F" />
            <VitalCard name="SpO2" value={latestVitals.spo2?.value ?? '--'} status={latestVitals.spo2?.status || 'NORMAL'} range="95-100" unit="%" />
            <VitalCard name="BMI" value={latestVitals.bmi?.value ?? '--'} status={latestVitals.bmi?.status || 'NORMAL'} range="18.5-24.9" />
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No vitals recorded. Add a visit to record vitals.</p>
        )}
      </div>

      {/* Medicines */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Pill size={20}/> Current Medicines</h3>
        {activeMedicines?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium">
                <tr>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Dosage</th>
                  <th className="px-4 py-3">Frequency</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Before → Now</th>
                  <th className="px-4 py-3">Effectiveness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeMedicines.map((med, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-medium text-gray-900">{med.medicineName}</td>
                    <td className="px-4 py-3">{med.dosage}</td>
                    <td className="px-4 py-3">{med.frequency}</td>
                    <td className="px-4 py-3">{med.targetVital || '--'}</td>
                    <td className="px-4 py-3 text-xs">
                      {med.beforeValue} → {med.currentValue || 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      {med.effectiveness !== undefined && med.effectiveness !== 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 rounded-full h-2 max-w-[100px]">
                            <div className={`h-2 rounded-full ${med.effectiveness > 15 ? 'bg-green-500' : med.effectiveness > 5 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, Math.max(0, Math.abs(med.effectiveness)))}%` }}></div>
                          </div>
                          <span className="text-xs text-gray-500">{med.effectiveness}%</span>
                        </div>
                      ) : <span className="text-xs text-gray-400">Tracking...</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No active medicines.</p>
        )}
      </div>

      {/* Cross-Hospital Treatment History */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-2">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
              <Building2 size={20} className="text-blue-600"/> Cross-Hospital Treatment History
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Unified electronic medical record accessible across any healthcare facility via UHID: <span className="font-mono font-medium text-blue-600">{patient.uhid}</span>
            </p>
          </div>
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100 self-start sm:self-auto">
            {visitHistory?.length || 0} Encounter{visitHistory?.length === 1 ? '' : 's'}
          </span>
        </div>

        {visitHistory?.length > 0 ? (
          <div className="space-y-4">
            {visitHistory.map((visit, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-200/80 bg-gradient-to-r from-gray-50/50 to-white hover:border-blue-200 transition-colors shadow-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-800 text-xs font-semibold rounded-md border border-blue-100">
                      <Building2 size={13} className="text-blue-600"/>
                      {visit.hospital || 'General Hospital'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-md">
                      <Stethoscope size={13} className="text-slate-500"/>
                      Dr. {visit.doctor || 'Attending Physician'}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                    <Calendar size={13} className="text-slate-400"/>
                    {visit.date}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-sm">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-0.5">Diagnosis / Procedure</span>
                    <span className="font-semibold text-slate-900 text-base">{visit.diagnosis}</span>
                  </div>

                  {visit.notes && (
                    <div className="mt-2 text-xs text-slate-600 bg-gray-50/80 p-2.5 rounded-lg border border-gray-100 flex items-start gap-1.5">
                      <FileText size={13} className="text-slate-400 mt-0.5 shrink-0"/>
                      <span>{visit.notes}</span>
                    </div>
                  )}

                  {visit.vitals && (
                    <div className="mt-3 pt-2.5 border-t border-dashed border-gray-100 flex flex-wrap gap-2 text-xs">
                      {visit.vitals.bp && visit.vitals.bp !== '0/0' && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-mono">
                          BP: <strong>{visit.vitals.bp}</strong> mmHg
                        </span>
                      )}
                      {visit.vitals.sugar > 0 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-mono">
                          Sugar: <strong>{visit.vitals.sugar}</strong> mg/dL
                        </span>
                      )}
                      {visit.vitals.hr > 0 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-mono">
                          HR: <strong>{visit.vitals.hr}</strong> bpm
                        </span>
                      )}
                      {visit.vitals.spo2 > 0 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-mono">
                          SpO₂: <strong>{visit.vitals.spo2}</strong>%
                        </span>
                      )}
                      {visit.vitals.weight > 0 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-mono">
                          Wt: <strong>{visit.vitals.weight}</strong> kg
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 border border-dashed rounded-xl">
            <Building2 size={32} className="mx-auto mb-2 text-slate-300"/>
            <p className="text-sm font-medium text-slate-600">No hospital visits recorded yet.</p>
            <p className="text-xs text-slate-400 mt-1">When any hospital treats this patient and records an encounter, it will appear here in chronological order.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
