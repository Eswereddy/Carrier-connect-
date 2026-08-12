import { Link } from 'react-router-dom';
import { formatSalary } from '../../utils/format';

const JobCard = ({ job }) => {
  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">{job.title}</h3>
          <p className="mt-0.5 text-sm text-gray-600">{job.company?.name || 'Company'}</p>
        </div>
        <span className="whitespace-nowrap rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
          {job.jobType}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
        <span className="flex items-center gap-1">📍 {job.location}</span>
        <span className="flex items-center gap-1">💰 {formatSalary(job.salaryRange)}</span>
      </div>

      {job.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
};

export default JobCard;
