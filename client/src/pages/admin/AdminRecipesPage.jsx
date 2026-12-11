// src/pages/admin/AdminRecipesPage.jsx
import React, { useEffect, useState } from 'react';
import adminService from '../../services/adminService.js';
import toast from 'react-hot-toast';

const AdminRecipesPage = () => {
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectReasons, setRejectReasons] = useState({});

  useEffect(() => {
    fetchPendingRecipes();
  }, []);

  const fetchPendingRecipes = async () => {
    try {
      const data = await adminService.getPendingRecipes();
      setPendingRecipes(data);
    } catch (error) {
      console.error('Failed to fetch pending recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await adminService.approveRecipe(id);
      toast.success('Recipe approved');
      fetchPendingRecipes();
    } catch (error) {
      toast.error('Failed to approve recipe');
    }
  };

  const handleReject = async (id) => {
    try {
      await adminService.rejectRecipe(id, rejectReasons[id] || '');
      toast.success('Recipe rejected');
      fetchPendingRecipes();
    } catch (error) {
      toast.error('Failed to reject recipe');
    }
  };

  const updateRejectReason = (id, reason) => {
    setRejectReasons({ ...rejectReasons, [id]: reason });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Pending Recipes</h1>
      
      {pendingRecipes.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">No pending recipes to review.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pendingRecipes.map(recipe => (
            <div key={recipe._id} className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-2">{recipe.name}</h2>
              <p className="text-gray-600 mb-2">
                <strong>Created by:</strong> {recipe.createdBy?.name} ({recipe.createdBy?.email})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-gray-600"><strong>Description:</strong></p>
                  <p className="text-gray-700">{recipe.description}</p>
                </div>
                <div>
                  <p className="text-gray-600"><strong>Instructions:</strong></p>
                  <p className="text-gray-700">{recipe.instructions}</p>
                </div>
              </div>
              <div className="flex gap-4 mb-4 text-sm text-gray-600">
                <span>⏱️ Prep: {recipe.prepTime} min</span>
                <span>🍳 Cook: {recipe.cookTime} min</span>
                <span>🍽️ Servings: {recipe.servings}</span>
              </div>
              
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Ingredients:</h3>
                <ul className="list-disc list-inside">
                  {recipe.ingredients?.map((ing, idx) => (
                    <li key={idx} className="text-gray-700">
                      {ing.quantity} {ing.unit} {ing.ingredient?.name}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex gap-4 items-center">
                <button
                  onClick={() => handleApprove(recipe._id)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                  ✅ Approve Recipe
                </button>
                <div className="flex gap-2 flex-1">
                  <input
                    type="text"
                    placeholder="Rejection reason (optional)"
                    value={rejectReasons[recipe._id] || ''}
                    onChange={(e) => updateRejectReason(recipe._id, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    onClick={() => handleReject(recipe._id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                  >
                    ❌ Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRecipesPage;