const VitalCard = ({ name, value, status, range, unit }) => { // Reusable Vital Card Component (Props)
  const statusColors = {
    NORMAL: 'bg-green-100 text-green-700 border-green-200',
    HIGH: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    LOW: 'bg-blue-100 text-blue-700 border-blue-200',
    CRITICAL: 'bg-red-100 text-red-700 border-red-200',
  };

  const statusColor = statusColors[status] || 'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-medium text-gray-500">{name}</h4>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${statusColor}`}>
          {status}
        </span>
      </div>
      <div className="flex items-baseline gap-1 my-2">
        <span className="text-2xl font-bold text-gray-900">{value}</span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      <div className="text-xs text-gray-400">
        Normal: {range}
      </div>
    </div>
  );
};

export default VitalCard;
