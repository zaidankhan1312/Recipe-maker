// src/pages/admin/AdminReviewsPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import adminService from '../../services/adminService.js';
import toast from 'react-hot-toast';
import { 
  FaStar, 
  FaTrash, 
  FaSearch, 
  FaUser, 
  FaCalendarAlt,
  FaComment,
  FaSpinner,
  FaRegStar,
  FaExclamationTriangle
} from 'react-icons/fa';

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await adminService.getAllReviews();
      setReviews(data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (id, recipeName) => {
    if (window.confirm(`⚠️ Are you sure you want to delete the review for "${recipeName}"? This action cannot be undone.`)) {
      setDeletingId(id);
      try {
        await adminService.deleteReview(id);
        toast.success('Review deleted successfully');
        fetchReviews();
      } catch (error) {
        toast.error('Failed to delete review');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <FaStar key={i} className="text-yellow-500 text-xs" />
        ) : (
          <FaRegStar key={i} className="text-gray-300 text-xs" />
        )
      );
    }
    return stars;
  };

  const filteredReviews = reviews.filter(review =>
    review.recipe?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    review.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    review.comment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <FaStar className="text-amber-600 text-lg" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Reviews</h1>
            <p className="text-gray-500 text-sm">View and manage user feedback on recipes</p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by recipe, user, or comment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
          />
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipe</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Comment</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReviews.map((review, idx) => (
                <motion.tr
                  key={review._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4">
                    <Link 
                      to={`/recipes/${review.recipe?._id}`} 
                      className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline transition"
                    >
                      {review.recipe?.name || 'Unknown Recipe'}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                        <FaUser className="text-white text-xs" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{review.user?.name}</p>
                        <p className="text-xs text-gray-400">{review.user?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <div className="flex items-center gap-0.5">
                        {renderStars(review.rating)}
                      </div>
                      <span className="ml-1 text-sm font-semibold text-gray-700">{review.rating}/5</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-md">
                    <div className="flex items-start gap-2">
                      <FaComment className="text-gray-400 text-xs mt-0.5" />
                      <p className="text-gray-600 text-sm line-clamp-2">{review.comment}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <FaCalendarAlt className="text-xs text-gray-400" />
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDeleteReview(review._id, review.recipe?.name)}
                      disabled={deletingId === review._id}
                      className="px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-1 text-sm disabled:opacity-50"
                    >
                      {deletingId === review._id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredReviews.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaStar className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No reviews found</h3>
            <p className="text-gray-500 text-sm">
              {searchTerm ? 'Try adjusting your search' : 'No reviews have been submitted yet'}
            </p>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Total Reviews</p>
          <p className="text-2xl font-bold text-emerald-600">{reviews.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Average Rating</p>
          <p className="text-2xl font-bold text-amber-600">
            {reviews.length > 0 
              ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
              : '0'}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">5-Star Reviews</p>
          <p className="text-2xl font-bold text-green-600">
            {reviews.filter(r => r.rating === 5).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Low Rating (1-2)</p>
          <p className="text-2xl font-bold text-red-600">
            {reviews.filter(r => r.rating <= 2).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminReviewsPage;