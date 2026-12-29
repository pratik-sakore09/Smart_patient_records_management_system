import { useNavigate } from 'react-router-dom';

const PatientTable = ({ patients }) => { // Reusable Table Component (Props)
  const navigate = useNavigate(); // Router Navigation Hook

  if (!patients || patients.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
        No patients found.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">UHID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Age/Gender</th>
              <th className="px-6 py-4">Blood Group</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {patients.map((patient) => (
              <tr 
                key={patient.uhid} 
                onClick={() => navigate(`/patients/${patient.uhid}`)}
                className="hover:bg-blue-50/50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 font-medium text-blue-600">{patient.uhid}</td>
                <td className="px-6 py-4 font-medium text-gray-900">{patient.name}</td>
                <td className="px-6 py-4 text-gray-500">{patient.age} / {patient.gender}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-red-50 text-red-700 rounded text-xs font-medium border border-red-100">
                    {patient.bloodGroup}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {patient.status === 'Active' ? (
                    <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
                  ) : (
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Inactive</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientTable;
