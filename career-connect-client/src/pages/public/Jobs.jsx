import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs } from '../../redux/slices/jobsSlice';
import JobCard from '../../components/common/JobCard';
import { JobCardSkeletonGrid } from '../../components/common/JobCardSkeleton';
import JobFilters, {
  MIN_SALARY_BOUND,
  MAX_SALARY_BOUND,
} from '../../components/common/JobFilters';
import Pagination from '../../components/common/Pagination';

const PAGE_SIZE = 9;

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { list, listStatus, listError, page, pages, total } = useSelector((s) => s.jobs);

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [filters, setFilters] = useState({
    jobTypes: [],
    location: searchParams.get('location') || '',
    minSalary: MIN_SALARY_BOUND,
    maxSalary: MAX_SALARY_BOUND,
  });
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);

  // The API only supports a single exact jobType. If more than one is
  // checked, fetch unfiltered-by-type and narrow client-side instead.
  const singleJobType = filters.jobTypes.length === 1 ? filters.jobTypes[0] : undefined;

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: PAGE_SIZE,
    };
    if (keyword.trim()) params.keyword = keyword.trim();
    if (filters.location) params.location = filters.location;
    if (singleJobType) params.jobType = singleJobType;
    if (filters.minSalary > MIN_SALARY_BOUND) params.minSalary = filters.minSalary;
    if (filters.maxSalary < MAX_SALARY_BOUND) params.maxSalary = filters.maxSalary;

    dispatch(fetchJobs(params));

    const next = new URLSearchParams();
    if (params.keyword) next.set('keyword', params.keyword);
    if (params.location) next.set('location', params.location);
    if (currentPage > 1) next.set('page', String(currentPage));
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, currentPage, keyword, filters.location, singleJobType, filters.minSalary, filters.maxSalary]);

  const visibleJobs = useMemo(() => {
    if (filters.jobTypes.length <= 1) return list;
    return list.filter((job) => filters.jobTypes.includes(job.jobType));
  }, [list, filters.jobTypes]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      jobTypes: [],
      location: '',
      minSalary: MIN_SALARY_BOUND,
      maxSalary: MAX_SALARY_BOUND,
    });
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <form onSubmit={handleSearchSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search by title, company, or keyword"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="submit"
          className="rounded-md bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Search
        </button>
      </form>

      <div className="flex flex-col gap-6 md:flex-row">
        <JobFilters
          filters={filters}
          onChange={(next) => {
            setFilters(next);
            setCurrentPage(1);
          }}
          onReset={handleResetFilters}
        />

        <div className="flex-1">
          <p className="mb-3 text-sm text-gray-500">
            {listStatus === 'loading' ? 'Searching…' : `${total} job${total === 1 ? '' : 's'} found`}
          </p>

          {listStatus === 'failed' && (
            <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">{listError}</div>
          )}

          {listStatus !== 'loading' && visibleJobs.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">
              No jobs match your filters. Try broadening your search.
            </div>
          )}

          {listStatus === 'loading' ? (
            <JobCardSkeletonGrid count={PAGE_SIZE} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          <Pagination page={page} pages={pages} onPageChange={setCurrentPage} />
        </div>
      </div>
    </div>
  );
};

export default Jobs;
