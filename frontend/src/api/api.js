import axios from 'axios';

const api = axios.create({ // Axios HTTP Client Instance
  baseURL: 'http://localhost:3001/api',
});

// Patient CRUD API Calls
export const getPatients = () => api.get('/patients').then(res => res.data); // API Call (GET)
export const getPatient = (uhid) => api.get(`/patients/${uhid}`).then(res => res.data);
export const createPatient = (data) => api.post('/patients', data).then(res => res.data); // API Call (POST)
export const updatePatient = (uhid, data) => api.put(`/patients/${uhid}`, data).then(res => res.data); // API Call (PUT)
export const deletePatient = (uhid) => api.delete(`/patients/${uhid}`).then(res => res.data); // API Call (DELETE)
export const searchPatients = (q, type) => api.get(`/patients/search?q=${q}&type=${type}`).then(res => res.data);

// Visit & Prescription API Calls
export const addVisit = (uhid, data) => api.post(`/patients/${uhid}/visits`, data).then(res => res.data);
export const getVisits = (uhid) => api.get(`/patients/${uhid}/visits`).then(res => res.data);
export const addMedicine = (uhid, data) => api.post(`/patients/${uhid}/medicines`, data).then(res => res.data);

// Drug Safety & Clinical Validation API Calls
export const checkInteraction = (data) => api.post('/drugs/check-interaction', data).then(res => res.data);
export const checkAllergy = (data) => api.post('/drugs/check-allergy', data).then(res => res.data);
export const calculateRisk = (data) => api.post('/risk/calculate', data).then(res => res.data);
export const validateVitals = (data) => api.post('/vitals/validate', data).then(res => res.data);

// Dashboard Report & RBAC Authentication API Calls
export const getPatientDashboard = (uhid) => api.get(`/patients/${uhid}/dashboard`).then(res => res.data);
export const getStats = () => api.get('/stats').then(res => res.data);
export const getAuthRoles = () => api.get('/auth/roles').then(res => res.data);
export const loginAuth = (roleId, pin) => api.post('/auth/login', { roleId, pin }).then(res => res.data);

export default api;
