import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const RiskGauge = ({ score, factors = [] }) => { // Data Visualization Component (Recharts)
  let category = 'LOW RISK';
  let color = '#22c55e'; // green
  if (score > 20 && score <= 40) { category = 'MODERATE'; color = '#eab308'; }
  else if (score > 40 && score <= 60) { category = 'MODERATE-HIGH'; color = '#f97316'; }
  else if (score > 60 && score <= 80) { category = 'HIGH RISK'; color = '#ef4444'; }
  else if (score > 80) { category = 'CRITICAL'; color = '#7f1d1d'; }

  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score }
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              startAngle={180}
              endAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="#f1f5f9" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center -mt-8">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs font-semibold tracking-wider" style={{ color }}>{category}</span>
        </div>
      </div>
      
      {factors.length > 0 && (
        <div className="w-full mt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2 border-b pb-1">Risk Factors</h4>
          <ul className="space-y-1">
            {factors.map((f, i) => (
              <li key={i} className="text-sm flex justify-between">
                <span className="text-gray-600">{f.factor}</span>
                <span className="font-medium text-gray-900">+{f.points}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default RiskGauge;
