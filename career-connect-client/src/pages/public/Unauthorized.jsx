import { Link } from 'react-router-dom';

const Unauthorized = () => (
  <div className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-2xl font-bold">Access denied</h1>
    <p className="mt-2 text-sm text-gray-500">
      Your account doesn&apos;t have permission to view this page.
    </p>
    <Link to="/" className="mt-4 inline-block text-brand-600 hover:underline">
      Back to home
    </Link>
  </div>
);

export default Unauthorized;
