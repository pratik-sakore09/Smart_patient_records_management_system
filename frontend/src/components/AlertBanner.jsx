import { AlertTriangle, Info, XOctagon } from 'lucide-react';

const AlertBanner = ({ type = 'warning', message, description }) => { // Reusable Component (Props)
  const styles = {
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-800',
      icon: <AlertTriangle className="text-amber-500" size={20} />
    },
    critical: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: <XOctagon className="text-red-500" size={20} />
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: <Info className="text-blue-500" size={20} />
    }
  };

  const style = styles[type] || styles.info;

  return (
    <div className={`${style.bg} ${style.border} ${style.text} border p-4 rounded-lg flex gap-3 items-start`}>
      <div className="mt-0.5">{style.icon}</div>
      <div>
        <h4 className="font-semibold">{message}</h4>
        {description && <p className="text-sm mt-1 opacity-90">{description}</p>}
      </div>
    </div>
  );
};

export default AlertBanner;
