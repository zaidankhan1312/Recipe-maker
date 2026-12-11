// src/pages/admin/AdminIngredientsPage.jsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ingredientService from '../../services/ingredientService.js';
import toast from 'react-hot-toast';
import { 
  FaPlus, 
  FaTrash, 
  FaSearch, 
  FaTags, 
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaUtensils,
  FaLeaf,
  FaAppleAlt,
  FaFish,
  FaCheese,
  FaPepperHot,
  FaBox,
  FaCalendarAlt
} from 'react-icons/fa';

const AdminIngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [newIngredient, setNewIngredient] = useState({
    name: '',
    isStaple: false,
    category: 'other',
  });

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      const data = await ingredientService.getAllIngredients();
      setIngredients(data);
    } catch (error) {
      console.error('Failed to fetch ingredients:', error);
      toast.error('Failed to load ingredients');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newIngredient.name.trim()) {
      toast.error('Ingredient name is required');
      return;
    }
    setSubmitting(true);
    try {
      await ingredientService.createIngredient(newIngredient);
      toast.success('Ingredient created successfully');
      setShowCreateForm(false);
      setNewIngredient({ name: '', isStaple: false, category: 'other' });
      fetchIngredients();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create ingredient');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`⚠️ Are you sure you want to delete "${name}"? This ingredient may be used in existing recipes.`)) {
      setDeletingId(id);
      try {
        await ingredientService.deleteIngredient(id);
        toast.success('Ingredient deleted successfully');
        fetchIngredients();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete ingredient');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      vegetable: <FaLeaf className="text-green-500" />,
      fruit: <FaAppleAlt className="text-red-500" />,
      meat: <FaFish className="text-amber-600" />,
      dairy: <FaCheese className="text-yellow-500" />,
      grain: <FaUtensils className="text-amber-500" />,
      spice: <FaPepperHot className="text-orange-500" />,
      other: <FaBox className="text-gray-500" />,
    };
    return icons[category] || icons.other;
  };

  const filteredIngredients = ingredients.filter(ing =>
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = [
    { value: 'vegetable', label: 'Vegetable', icon: <FaLeaf /> },
    { value: 'fruit', label: 'Fruit', icon: <FaAppleAlt /> },
    { value: 'meat', label: 'Meat', icon: <FaFish /> },
    { value: 'dairy', label: 'Dairy', icon: <FaCheese /> },
    { value: 'grain', label: 'Grain', icon: <FaUtensils /> },
    { value: 'spice', label: 'Spice', icon: <FaPepperHot /> },
    { value: 'other', label: 'Other', icon: <FaBox /> },
  ];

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
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <FaTags className="text-emerald-600 text-lg" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Ingredients</h1>
            <p className="text-gray-500 text-sm">Add, edit, and remove recipe ingredients</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="relative w-64">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:from-emerald-600 hover:to-teal-600 transition flex items-center gap-2 shadow-md"
          >
            <FaPlus className="text-sm" />
            {showCreateForm ? 'Cancel' : 'Add Ingredient'}
          </button>
        </div>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-md border border-gray-100 mb-6 overflow-hidden"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <FaPlus className="text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Create New Ingredient</h2>
              </div>
              
              <form onSubmit={handleCreate} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ingredient Name</label>
                  <input
                    type="text"
                    value={newIngredient.name}
                    onChange={(e) => setNewIngredient({ ...newIngredient, name: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    placeholder="e.g., Cinnamon, Turmeric, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {categories.map(cat => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setNewIngredient({ ...newIngredient, category: cat.value })}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                          newIngredient.category === cat.value
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {cat.icon}
                        <span className="text-sm">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newIngredient.isStaple}
                      onChange={(e) => setNewIngredient({ ...newIngredient, isStaple: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Staple Ingredient</span>
                      <p className="text-xs text-gray-400">Commonly available (salt, pepper, oil, etc.)</p>
                    </div>
                  </label>
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                    Create Ingredient
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ingredients Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Ingredient</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Staple</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredIngredients.map((ingredient, idx) => (
                <motion.tr
                  key={ingredient._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                        {getCategoryIcon(ingredient.category)}
                      </div>
                      <span className="font-medium text-gray-800 capitalize">{ingredient.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 capitalize">
                      {getCategoryIcon(ingredient.category)}
                      {ingredient.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {ingredient.isStaple ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 text-sm">
                        <FaCheckCircle className="text-xs" />
                        Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-gray-400 text-sm">
                        <FaTimesCircle className="text-xs" />
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <FaCalendarAlt className="text-xs text-gray-400" />
                      {new Date(ingredient.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDelete(ingredient._id, ingredient.name)}
                      disabled={deletingId === ingredient._id}
                      className="px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-1 text-sm disabled:opacity-50"
                    >
                      {deletingId === ingredient._id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredIngredients.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaTags className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No ingredients found</h3>
            <p className="text-gray-500 text-sm">
              {searchTerm ? 'Try adjusting your search' : 'Click "Add Ingredient" to create one'}
            </p>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Total Ingredients</p>
          <p className="text-2xl font-bold text-emerald-600">{ingredients.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Staple Ingredients</p>
          <p className="text-2xl font-bold text-blue-600">{ingredients.filter(i => i.isStaple).length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Categories</p>
          <p className="text-2xl font-bold text-purple-600">{new Set(ingredients.map(i => i.category)).size}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Vegetables</p>
          <p className="text-2xl font-bold text-green-600">{ingredients.filter(i => i.category === 'vegetable').length}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminIngredientsPage;