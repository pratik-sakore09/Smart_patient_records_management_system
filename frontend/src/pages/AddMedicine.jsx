import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, KeyRound } from 'lucide-react';
import { addMedicine, checkInteraction, checkAllergy, getPatientDashboard } from '../api/api';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';

const AddMedicine = () => { // Prescription Page (with RBAC Guard & Safety Checks)
  const { uhid } = useParams(); // URL Param Hook
  const navigate = useNavigate();
  const { isReceptionist, currentUser, setIsLoginModalOpen } = useAuth(); // Context Hook
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [patientData, setPatientData] = useState(null);
  
  const [conflict, setConflict] = useState(null);
  const [allergyWarning, setAllergyWarning] = useState(null);
  const [override, setOverride] = useState(false);

  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    targetVital: 'bpSystolic',
    currentValue: ''
  });

  useEffect(() => {
    getPatientDashboard(uhid).then(setData => {
      setPatientData(setData);
    }).catch(err => console.error(err));
  }, [uhid]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const checkSafety = async () => {
      if (formData.medicineName.length < 3 || !patientData) return;
      
      setConflict(null);
      setAllergyWarning(null);
      
      try { // Exception Handling
        const allergyRes = await checkAllergy({ // API Call: Cross-Family Allergy Check
          drug: formData.medicineName,
          allergies: patientData.patient.allergies || []
        });
        if (allergyRes.hasAllergy) {
          setAllergyWarning(allergyRes.reason || `Patient is allergic to ${allergyRes.allergy || 'this drug'}.`);
        }

        const activeMeds = (patientData.activeMedicines || []).map(m => m.medicineName);
        if (activeMeds.length > 0) {
          const interactionRes = await checkInteraction({ // Drug Interaction Check
            drug: formData.medicineName,
            currentMeds: activeMeds
          });
          if (interactionRes.interactions && interactionRes.interactions.length > 0) {
            const first = interactionRes.interactions[0];
            setConflict({
              severity: first.severity,
              message: `Collides with ${first.drug1.toLowerCase() === formData.medicineName.toLowerCase() ? first.drug2 : first.drug1}: ${first.reason}`
            });
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    const timer = setTimeout(checkSafety, 500); // Debounced Effect Hook
    return () => clearTimeout(timer);
  }, [formData.medicineName, patientData]);

  const handleSubmit = async (e) => { // Form Submit Handler
    e.preventDefault();
    if ((conflict?.severity === 'HIGH' || allergyWarning) && !override) {
      alert("Please check the override box to proceed with conflicts.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await addMedicine(uhid, {
        ...formData,
        currentValue: parseFloat(formData.currentValue) || undefined
      });
      navigate(`/patients/${uhid}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding medicine');
    } finally {
      setLoading(false);
    }
  };

  if (isReceptionist) { // RBAC Access Guard: Block Receptionist from Prescribing
    return (
      <div className="max-w-xl mx-auto my-12 bg-white p-8 rounded-2xl shadow-sm border border-amber-200 text-center space-y-4">
        <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <Lock size={28} />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Prescription Access Restricted</h2>
        <p className="text-slate-600 text-sm">
          You are currently logged in as <strong>{currentUser?.name} ({currentUser?.role})</strong>. Prescribing medications requires Doctor authorization.
        </p>
        <div className="pt-4 flex items-center justify-center gap-3">
          <button 
            type="button"
            onClick={() => navigate(-1)} 
            className="px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button 
            type="button"
            onClick={() => setIsLoginModalOpen(true)} 
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <KeyRound size={16} /> Switch User
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Add Medicine</h1>
        <p className="text-slate-500">Prescribe new medicine for patient {uhid}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 space-y-6">
        {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Medicine Name</label>
            <input required type="text" name="medicineName" value={formData.medicineName} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. Aspirin" />
          </div>

          {allergyWarning && (
            <AlertBanner type="critical" message="Allergy Warning" description={allergyWarning} />
          )}

          {conflict && (
            <AlertBanner type={conflict.severity === 'HIGH' ? 'critical' : 'warning'} message={`Drug Interaction: ${conflict.severity}`} description={conflict.message} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">Dosage</label><input required type="text" name="dosage" value={formData.dosage} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. 50mg" /></div>
            <div><label className="block text-sm font-medium mb-1">Frequency</label><input required type="text" name="frequency" value={formData.frequency} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. 1-0-1" /></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Target Vital (Optional)</label>
              <select name="targetVital" value={formData.targetVital} onChange={handleInputChange} className="w-full p-2 border rounded-lg">
                <option value="">None</option>
                <option value="bpSystolic">BP Systolic</option>
                <option value="bpDiastolic">BP Diastolic</option>
                <option value="bloodSugar">Blood Sugar</option>
                <option value="heartRate">Heart Rate</option>
                <option value="temperature">Temperature</option>
                <option value="spo2">SpO2</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Current Vital Value (Before med)</label>
              <input type="number" step="0.1" name="currentValue" value={formData.currentValue} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
            </div>
          </div>
        </div>

        {(allergyWarning || conflict?.severity === 'HIGH') && (
          <div className="p-4 border border-red-200 bg-red-50 rounded-lg flex items-start gap-3">
            <input type="checkbox" id="override" checked={override} onChange={e => setOverride(e.target.checked)} className="mt-1" />
            <label htmlFor="override" className="text-sm text-red-800 font-medium">
              I acknowledge the high-risk conflicts and authorize this prescription.
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={() => navigate(`/patients/${uhid}`)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading || ((conflict?.severity === 'HIGH' || allergyWarning) && !override)} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Saving...' : 'Add Medicine'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicine;
