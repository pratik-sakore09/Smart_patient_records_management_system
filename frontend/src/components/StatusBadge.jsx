const StatusBadge = ({ status, type = 'default' }) => { // Reusable Badge Component (Props)
  if (type === 'risk') {
    const riskColors = {
      'LOW RISK': 'bg-green-100 text-green-700',
      'MODERATE': 'bg-yellow-100 text-yellow-700',
      'MODERATE-HIGH': 'bg-orange-100 text-orange-700',
      'HIGH RISK': 'bg-red-100 text-red-700',
      'CRITICAL': 'bg-red-900 text-white',
    };
    const color = riskColors[status] || 'bg-gray-100 text-gray-700';
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${color}`}>
        {status}
      </span>
    );
  }

  if (type === 'vital') {
    const vitalColors = {
      'NORMAL': 'bg-green-100 text-green-700',
      'HIGH': 'bg-yellow-100 text-yellow-700',
      'LOW': 'bg-blue-100 text-blue-700',
      'CRITICAL': 'bg-red-100 text-red-700',
    };
    const color = vitalColors[status] || 'bg-gray-100 text-gray-700';
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${color}`}>
        {status}
      </span>
    );
  }

  // Default active/inactive
  const isActive = status === 'Active' || status === true;
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
};

export default StatusBadge;
