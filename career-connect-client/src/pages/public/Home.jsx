import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LiveJobsFeed from '../../components/common/LiveJobsFeed';

const Home = () => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="bg-gradient-to-b from-brand-50 to-white">
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Find your next role with Career Connect
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Search thousands of jobs from companies that are hiring right now.
        </p>

        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm sm:flex-row"
        >
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Job title, keyword, or company"
            className="flex-1 rounded-md border-0 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="flex-1 rounded-md border-0 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:max-w-[220px]"
          />
          <button
            type="submit"
            className="rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Search Jobs
          </button>
        </form>
      </div>

      <LiveJobsFeed />
    </div>
  );
};

export default Home;
