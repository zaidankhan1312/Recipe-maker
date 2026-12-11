import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminNavbar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/admin" className="text-xl font-bold text-red-400">
              Admin Panel
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link to="/admin" className="hover:text-gray-300">Dashboard</Link>
              <Link to="/admin/users" className="hover:text-gray-300">Users</Link>
              <Link to="/admin/recipes" className="hover:text-gray-300">Recipes</Link>
              <Link to="/admin/ingredients" className="hover:text-gray-300">Ingredients</Link>
              <Link to="/admin/reviews" className="hover:text-gray-300">Reviews</Link>
              <Link to="/" className="hover:text-gray-300">View Site</Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLogout}
              className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;