const STYLES = {
  accepted: 'bg-green-100 text-green-700',
  reviewed: 'bg-blue-100 text-blue-700',
  pending: 'bg-yellow-100 text-yellow-800',
  rejected: 'bg-red-100 text-red-700',
};

const StatusBadge = ({ status }) => {
  const classes = STYLES[status] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${classes}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
