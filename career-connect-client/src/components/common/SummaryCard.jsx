const SummaryCard = ({ label, value, icon, accent = 'text-brand-600' }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      {icon && <span className="text-xl">{icon}</span>}
    </div>
    <p className={`mt-2 text-3xl font-bold ${accent}`}>{value}</p>
  </div>
);

export default SummaryCard;
