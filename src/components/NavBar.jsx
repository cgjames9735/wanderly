import { Link, useLocation } from 'react-router-dom';

export default function NavBar() {
  const { pathname } = useLocation();
  const linkClass = (path) =>
    `px-3 py-2 rounded-md ${pathname === path ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-100'}`;

  return (
    <nav className="flex gap-4 p-4 bg-white shadow-md">
      <Link className={linkClass('/')} to="/">Home</Link>
      <Link className={linkClass('/popular')} to="/popular">Popular</Link>
      <Link className={linkClass('/builder')} to="/builder">Builder</Link>
      <Link className={linkClass('/budget')} to="/budget">Budget</Link>
      <Link className={linkClass('/share')} to="/share">Share</Link>
      <Link className={linkClass('/waitlist')} to="/waitlist">Waitlist</Link>
    </nav>
  );
}
