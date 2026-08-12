const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Internship'];

// The API has no "list distinct locations" endpoint, so this is a curated
// preset list rather than one derived from live data.
const LOCATIONS = [
  'All Locations',
  'Remote',
  'New York, NY',
  'San Francisco, CA',
  'Austin, TX',
  'London, UK',
  'Bengaluru, India',
];

const MIN_SALARY_BOUND = 0;
const MAX_SALARY_BOUND = 300000;

const JobFilters = ({ filters, onChange, onReset }) => {
  const { jobTypes, location, minSalary, maxSalary } = filters;

  const toggleJobType = (type) => {
    const next = jobTypes.includes(type)
      ? jobTypes.filter((t) => t !== type)
      : [...jobTypes, type];
    onChange({ ...filters, jobTypes: next });
  };

  return (
    <aside className="w-full shrink-0 rounded-lg border border-gray-200 bg-white p-5 md:w-64">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">Filters</h2>
        <button onClick={onReset} className="text-xs font-medium text-brand-600 hover:underline">
          Reset
        </button>
      </div>

      {/* Job type */}
      <div className="mt-5">
        <h3 className="text-sm font-medium text-gray-700">Job Type</h3>
        <div className="mt-2 space-y-2">
          {JOB_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={jobTypes.includes(type)}
                onChange={() => toggleJobType(type)}
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              {type}
            </label>
          ))}
        </div>
        {jobTypes.length > 1 && (
          <p className="mt-2 text-xs text-gray-400">
            Multiple types are matched against the current page's results.
          </p>
        )}
      </div>

      {/* Salary range */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-gray-700">Salary Range</h3>
        <p className="mt-1 text-xs text-gray-500">
          ${minSalary.toLocaleString()} - ${maxSalary.toLocaleString()}
        </p>
        <div className="mt-2 space-y-2">
          <input
            type="range"
            min={MIN_SALARY_BOUND}
            max={MAX_SALARY_BOUND}
            step={5000}
            value={minSalary}
            onChange={(e) =>
              onChange({ ...filters, minSalary: Math.min(Number(e.target.value), maxSalary) })
            }
            className="w-full accent-brand-600"
          />
          <input
            type="range"
            min={MIN_SALARY_BOUND}
            max={MAX_SALARY_BOUND}
            step={5000}
            value={maxSalary}
            onChange={(e) =>
              onChange({ ...filters, maxSalary: Math.max(Number(e.target.value), minSalary) })
            }
            className="w-full accent-brand-600"
          />
        </div>
      </div>

      {/* Location */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-gray-700">Location</h3>
        <select
          value={location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
          className="mt-2 w-full rounded-md border border-gray-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc === 'All Locations' ? '' : loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
};

export default JobFilters;
export { MIN_SALARY_BOUND, MAX_SALARY_BOUND };
