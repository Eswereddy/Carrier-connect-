import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-2xl font-bold">404 - Page not found</h1>
    <Link to="/" className="mt-4 inline-block text-brand-600 hover:underline">
      Back to home
    </Link>
  </div>
);

export default NotFound;
