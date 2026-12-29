import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { addVisit, validateVitals } from '../api/api';
import StatusBadge from '../components/StatusBadge';

const AddVisit = () => { // Visit & Vitals Form Component
  const { uhid } = useParams(); // URL Param Hook
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [vitalStatus, setVitalStatus] = useState({});

  const [formData, setFormData] = useState({
    hospital: '',
    doctor: '',
    diagnosis: '',
    notes: '',
    vitals: {
      bpSystolic: '',
      bpDiastolic: '',
      bloodSugar: '',
      heartRate: '',
      temperature: '',
      spo2: '',
      weight: '',
      height: ''
    }
  });

  const handleInputChange = (e, isVital = false) => {
    const { name, value } = e.target;
    if (isVital) {
      setFormData(prev => ({
        ...prev,
        vitals: { ...prev.vitals, [name]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const checkVitals = async () => { // Vitals Validation Handler
    try { // Exception Handling
      const v = { ...formData.vitals };
      const parsed = {
        bpSystolic: v.bpSystolic ? parseFloat(v.bpSystolic) : undefined,
        bpDiastolic: v.bpDiastolic ? parseFloat(v.bpDiastolic) : undefined,
        sugar: v.bloodSugar ? parseFloat(v.bloodSugar) : undefined,
        heartRate: v.heartRate ? parseFloat(v.heartRate) : undefined,
        temperature: v.temperature ? parseFloat(v.temperature) : undefined,
        spo2: v.spo2 ? parseFloat(v.spo2) : undefined,
        weight: v.weight ? parseFloat(v.weight) : undefined,
        height: v.height ? parseFloat(v.height) : undefined,
      };

      if (parsed.weight && parsed.height) {
        parsed.bmi = parseFloat((parsed.weight / Math.pow(parsed.height / 100, 2)).toFixed(1));
      }

      const hasValues = Object.values(parsed).some(val => val !== undefined);
      if (hasValues) {
        const res = await validateVitals(parsed); // API Call: Validate Vitals Ranges
        const statusMap = {};
        if (res?.results) {
          res.results.forEach(r => {
            // Map vital names to frontend state keys
            if (r.name === 'bp_systolic') statusMap['bpSystolic'] = r.status;
            else if (r.name === 'bp_diastolic') statusMap['bpDiastolic'] = r.status;
            else if (r.name === 'sugar') statusMap['bloodSugar'] = r.status;
            else if (r.name === 'heart_rate') statusMap['heartRate'] = r.status;
            else if (r.name === 'temperature') statusMap['temperature'] = r.status;
            else if (r.name === 'spo2') statusMap['spo2'] = r.status;
          });
        }
        setVitalStatus(statusMap);
      }
    } catch (err) {
      console.error('Vital check error:', err);
    }
  };

  const handleSubmit = async (e) => { // Form Submit Handler
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const v = formData.vitals;
      const parsedVitals = {};
      Object.keys(v).forEach(k => {
        if (v[k]) parsedVitals[k] = parseFloat(v[k]);
      });

      const dataToSubmit = {
        hospital: formData.hospital,
        doctor: formData.doctor,
        diagnosis: formData.diagnosis,
        notes: formData.notes,
        vitals: parsedVitals
      };

      await addVisit(uhid, dataToSubmit);
      navigate(`/patients/${uhid}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding visit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Add Visit</h1>
        <p className="text-slate-500">Record a new hospital visit for patient {uhid}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 space-y-6">
        {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

        <div className="space-y-4">
          <h3 className="text-lg font-medium border-b pb-2">Visit Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700">Hospital / Clinic Name</label>
              <input required name="hospital" value={formData.hospital} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. Apollo Hospital, City Clinic" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700">Attending Doctor Name</label>
              <input required name="doctor" value={formData.doctor} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. Dr. Rajesh Sharma" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1 text-slate-700">Diagnosis / Treatment Purpose</label>
              <input required name="diagnosis" value={formData.diagnosis} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. Acute Bronchitis, Follow-up consultation" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1 text-slate-700">Doctor's Clinical Notes (Optional)</label>
              <textarea name="notes" value={formData.notes} onChange={handleInputChange} className="w-full p-2 border rounded-lg" rows="3" placeholder="Treatment summary, prescription advice, or test recommendations..."></textarea>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h3 className="text-lg font-medium">Vitals</h3>
            <button type="button" onClick={checkVitals} className="text-sm text-blue-600 hover:underline">Check Values</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(formData.vitals).map(vital => (
              <div key={vital}>
                <label className="block text-sm font-medium mb-1 capitalize flex justify-between">
                  {vital.replace(/([A-Z])/g, ' $1').trim()}
                  {vitalStatus[vital] && <StatusBadge status={vitalStatus[vital]} type="vital" />}
                </label>
                <input type="number" step="0.1" name={vital} value={formData.vitals[vital]} onChange={e => handleInputChange(e, true)} onBlur={checkVitals} className="w-full p-2 border rounded-lg" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={() => navigate(`/patients/${uhid}`)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Visit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddVisit;
