import { ClipLoader } from 'react-spinners';

/**
 * Centered loading spinner. Use `inline` to drop the centering wrapper
 * (e.g. inside a button next to text).
 */
const Spinner = ({ size = 32, color = '#173fcc', inline = false, label }) => {
  const spinner = <ClipLoader size={size} color={color} aria-label={label || 'Loading'} />;

  if (inline) return spinner;

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      {spinner}
      {label && <p className="text-sm text-gray-500">{label}</p>}
    </div>
  );
};

export default Spinner;
