import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPatient } from '../api/api';

const AddPatient = () => { // Multi-Step Registration Form Component
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // State Hook (Form Step)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [allergyInput, setAllergyInput] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    bloodGroup: 'A+',
    emergencyContact: '',
    allergies: [],
    lifestyle: {
      smoker: false,
      exercise: false,
      alcohol: false,
      familyHeartHistory: false
    },
    initialVitals: {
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

  const handleInputChange = (e, section = null) => {
    const { name, value, type, checked } = e.target;
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [name]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddAllergy = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault();
      if (allergyInput.trim() && !formData.allergies.includes(allergyInput.trim())) {
        setFormData(prev => ({ ...prev, allergies: [...prev.allergies, allergyInput.trim()] }));
        setAllergyInput('');
      }
    }
  };

  const removeAllergy = (allergy) => {
    setFormData(prev => ({
      ...prev,
      allergies: prev.allergies.filter(a => a !== allergy)
    }));
  };

  const calculateBMI = () => { // Helper Function: Live BMI Calculation
    const w = parseFloat(formData.initialVitals.weight);
    const h = parseFloat(formData.initialVitals.height) / 100; // cm to m
    if (w > 0 && h > 0) {
      return (w / (h * h)).toFixed(1);
    }
    return '--';
  };

  const handleSubmit = async (e) => { // Form Submit Handler & Input Validation
    e.preventDefault();
    setError(null);

    if (step === 1) { // Step 1 Validation Rules
      const parsedAge = parseInt(formData.age, 10);
      if (isNaN(parsedAge) || parsedAge < 0 || parsedAge > 120) {
        setError('Age must be a valid number between 0 and 120.');
        return;
      }
      if (!/^\d{10}$/.test(formData.phone.trim())) {
        setError('Phone number must be exactly 10 digits.');
        return;
      }
      if (!/^\d{10}$/.test(formData.emergencyContact.trim())) {
        setError('Emergency contact must be exactly 10 digits.');
        return;
      }
    }

    if (step < 4) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError(null);
    try { // Exception Handling
      const dataToSubmit = { ...formData };
      dataToSubmit.age = parseInt(dataToSubmit.age); // Type Conversion
      
      const v = dataToSubmit.initialVitals;
      if (v.bpSystolic || v.bpDiastolic || v.bloodSugar || v.heartRate || v.temperature || v.spo2 || v.weight || v.height) {
        dataToSubmit.initialVitals = {
          bpSystolic: parseInt(v.bpSystolic) || undefined,
          bpDiastolic: parseInt(v.bpDiastolic) || undefined,
          bloodSugar: parseInt(v.bloodSugar) || undefined,
          heartRate: parseInt(v.heartRate) || undefined,
          temperature: parseFloat(v.temperature) || undefined,
          spo2: parseInt(v.spo2) || undefined,
          weight: parseFloat(v.weight) || undefined,
          height: parseFloat(v.height) || undefined,
        };
      } else {
        delete dataToSubmit.initialVitals;
      }

      const res = await createPatient(dataToSubmit); // API Call: Create Patient Record
      alert(`Patient created successfully! UHID: ${res.uhid}`);
      navigate(`/patients/${res.uhid}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Add New Patient</h1>
        <p className="text-slate-500">Step {step} of 4</p>
      </div>

      <div className="flex gap-2 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className={`h-2 flex-1 rounded-full ${step >= i ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}
        
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">Personal Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Age (0 - 120)</label>
                <input required type="number" min="0" max="120" name="age" value={formData.age} onChange={handleInputChange} className="w-full p-2 border rounded-lg" placeholder="e.g. 35" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full p-2 border rounded-lg">
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange} className="w-full p-2 border rounded-lg">
                  <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                  <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input required type="text" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                <input required type="text" name="emergencyContact" value={formData.emergencyContact} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">Allergies</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Add Allergy</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={allergyInput} 
                  onChange={e => setAllergyInput(e.target.value)}
                  onKeyDown={handleAddAllergy}
                  className="flex-1 p-2 border rounded-lg" 
                  placeholder="e.g. Penicillin" 
                />
                <button type="button" onClick={handleAddAllergy} className="px-4 py-2 bg-slate-200 rounded-lg">Add</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {formData.allergies.map(a => (
                <span key={a} className="px-3 py-1 bg-red-100 text-red-800 rounded-full flex items-center gap-2">
                  {a}
                  <button type="button" onClick={() => removeAllergy(a)} className="text-red-500 font-bold">&times;</button>
                </span>
              ))}
              {formData.allergies.length === 0 && <span className="text-gray-400 text-sm">No allergies added.</span>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium border-b pb-2">Lifestyle Factors</h3>
            <div className="space-y-4">
              {['smoker', 'exercise', 'alcohol', 'familyHeartHistory'].map(factor => (
                <div key={factor} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="capitalize">{factor.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      name={factor} 
                      checked={formData.lifestyle[factor]} 
                      onChange={e => handleInputChange(e, 'lifestyle')} 
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">Initial Vitals (Optional)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm">BP Systolic</label><input type="number" name="bpSystolic" value={formData.initialVitals.bpSystolic} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">BP Diastolic</label><input type="number" name="bpDiastolic" value={formData.initialVitals.bpDiastolic} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">Blood Sugar (mg/dL)</label><input type="number" name="bloodSugar" value={formData.initialVitals.bloodSugar} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">Heart Rate (bpm)</label><input type="number" name="heartRate" value={formData.initialVitals.heartRate} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">Temperature (°F)</label><input type="number" step="0.1" name="temperature" value={formData.initialVitals.temperature} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">SpO2 (%)</label><input type="number" name="spo2" value={formData.initialVitals.spo2} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">Weight (kg)</label><input type="number" step="0.1" name="weight" value={formData.initialVitals.weight} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
              <div><label className="block text-sm">Height (cm)</label><input type="number" step="0.1" name="height" value={formData.initialVitals.height} onChange={e => handleInputChange(e, 'initialVitals')} className="w-full p-2 border rounded-lg" /></div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg flex justify-between items-center">
              <span className="font-medium text-blue-800">Calculated BMI</span>
              <span className="text-xl font-bold text-blue-900">{calculateBMI()}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          {step > 1 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Back</button>
          ) : <div></div>}
          <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {step < 4 ? 'Next' : (loading ? 'Saving...' : 'Save Patient')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPatient;
