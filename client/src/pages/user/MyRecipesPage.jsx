// src/pages/user/MyRecipesPage.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import recipeService from '../../services/recipeService.js';
import ingredientService from '../../services/ingredientService.js';
import toast from 'react-hot-toast';
import { 
  FaUpload, FaSpinner, FaTrash, FaEye, FaPlus, 
  FaTimes, FaClock, FaUtensils, FaStar, 
  FaSearch, FaTags, FaBookOpen,
  FaArrowRight, FaRegClock, FaRegStar,
  FaHeart, FaShare, FaEdit, FaEllipsisV,
  FaChevronDown, FaChevronUp, FaCheckCircle,
  FaChevronLeft, FaChevronRight, FaExclamationTriangle,
  FaSave
} from 'react-icons/fa';

const MyRecipesPage = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [recipesPerPage] = useState(6);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    instructions: '',
    prepTime: '',
    cookTime: '',
    servings: '',
    ingredients: [],
    image: '',
    imageFile: null
  });
  
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    instructions: '',
    prepTime: '',
    cookTime: '',
    servings: '',
    ingredients: [],
    image: '',
    imageFile: null,
    status: ''
  });
  
  const [currentIngredient, setCurrentIngredient] = useState({
    ingredient: '',
    quantity: '',
    unit: '',
  });

  const [editCurrentIngredient, setEditCurrentIngredient] = useState({
    ingredient: '',
    quantity: '',
    unit: '',
  });

  useEffect(() => {
    fetchMyRecipes();
    fetchIngredients();
  }, []);

  const fetchMyRecipes = async () => {
    try {
      const data = await recipeService.getMyRecipes();
      setRecipes(data);
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIngredients = async () => {
    try {
      const data = await ingredientService.getAvailableIngredients();
      setIngredients(data);
    } catch (error) {
      console.error('Failed to fetch ingredients:', error);
      setIngredients([]);
    }
  };

  // Pagination calculations
  const indexOfLastRecipe = currentPage * recipesPerPage;
  const indexOfFirstRecipe = indexOfLastRecipe - recipesPerPage;
  const currentRecipes = recipes.slice(indexOfFirstRecipe, indexOfLastRecipe);
  const totalPages = Math.ceil(recipes.length / recipesPerPage);

  // Change page
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    setUploadingImage(true);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    
    setFormData({ ...formData, imageFile: file });
    toast.success('Image selected');
    setUploadingImage(false);
  };

  const handleEditImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    setUploadingImage(true);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    
    setEditFormData({ ...editFormData, imageFile: file });
    toast.success('Image selected');
    setUploadingImage(false);
  };

  const removeImage = () => {
    setFormData({ ...formData, image: '', imageFile: null });
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeEditImage = () => {
    setEditFormData({ ...editFormData, image: '', imageFile: null });
    setImagePreview('');
    if (editFileInputRef.current) {
      editFileInputRef.current.value = '';
    }
  };

  const searchIngredients = (searchText) => {
    if (!searchText.trim()) {
      setSearchResults([]);
      return;
    }
    
    const filtered = ingredients.filter(ing => 
      ing.name.toLowerCase().includes(searchText.toLowerCase())
    );
    setSearchResults(filtered);
  };

  const handleIngredientSearch = (e) => {
    const value = e.target.value;
    setCurrentIngredient({ ...currentIngredient, ingredient: value });
    searchIngredients(value);
  };

  const handleEditIngredientSearch = (e) => {
    const value = e.target.value;
    setEditCurrentIngredient({ ...editCurrentIngredient, ingredient: value });
    searchIngredients(value);
  };

  const handleSelectIngredient = (ingredient) => {
    setCurrentIngredient({
      ingredient: ingredient._id,
      ingredientName: ingredient.name,
      quantity: '',
      unit: '',
    });
    setSearchResults([]);
  };

  const handleEditSelectIngredient = (ingredient) => {
    setEditCurrentIngredient({
      ingredient: ingredient._id,
      ingredientName: ingredient.name,
      quantity: '',
      unit: '',
    });
    setSearchResults([]);
  };

  const handleAddIngredient = () => {
    if (currentIngredient.ingredient && currentIngredient.quantity) {
      const ingredientObj = {
        ingredient: currentIngredient.ingredient,
        name: currentIngredient.ingredientName || currentIngredient.ingredient,
        quantity: currentIngredient.quantity,
        unit: currentIngredient.unit,
      };
      setFormData({
        ...formData,
        ingredients: [...formData.ingredients, ingredientObj],
      });
      setCurrentIngredient({ ingredient: '', ingredientName: '', quantity: '', unit: '' });
    } else {
      toast.error('Please select an ingredient and enter quantity');
    }
  };

  const handleEditAddIngredient = () => {
    if (editCurrentIngredient.ingredient && editCurrentIngredient.quantity) {
      const ingredientObj = {
        ingredient: editCurrentIngredient.ingredient,
        name: editCurrentIngredient.ingredientName || editCurrentIngredient.ingredient,
        quantity: editCurrentIngredient.quantity,
        unit: editCurrentIngredient.unit,
      };
      setEditFormData({
        ...editFormData,
        ingredients: [...editFormData.ingredients, ingredientObj],
      });
      setEditCurrentIngredient({ ingredient: '', ingredientName: '', quantity: '', unit: '' });
    } else {
      toast.error('Please select an ingredient and enter quantity');
    }
  };

  const handleRemoveIngredient = (index) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const handleEditRemoveIngredient = (index) => {
    setEditFormData({
      ...editFormData,
      ingredients: editFormData.ingredients.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (user?.isActive === false) {
      toast.error('Your account has been deactivated. You cannot create recipes.');
      return;
    }
    
    if (formData.ingredients.length === 0) {
      toast.error('Please add at least one ingredient');
      return;
    }
    
    const formDataToSend = new FormData();
    
    formDataToSend.append('name', formData.name);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('instructions', formData.instructions);
    formDataToSend.append('prepTime', formData.prepTime);
    formDataToSend.append('cookTime', formData.cookTime);
    formDataToSend.append('servings', formData.servings);
    
    const transformedIngredients = formData.ingredients.map(ing => ({
      ingredient: ing.ingredient,
      quantity: ing.quantity,
      unit: ing.unit
    }));
    formDataToSend.append('ingredients', JSON.stringify(transformedIngredients));
    
    if (formData.imageFile) {
      formDataToSend.append('image', formData.imageFile);
    } else if (fileInputRef.current && fileInputRef.current.files[0]) {
      formDataToSend.append('image', fileInputRef.current.files[0]);
    }
    
    try {
      const response = await recipeService.createRecipe(formDataToSend);
      toast.success(response.message || 'Recipe submitted for approval');
      
      if (response.newIngredients && response.newIngredients.length > 0) {
        toast.success(`✨ New ingredients added: ${response.newIngredients.join(', ')}`);
      }
      
      setShowCreateForm(false);
      setFormData({
        name: '',
        description: '',
        instructions: '',
        prepTime: '',
        cookTime: '',
        servings: '',
        ingredients: [],
        image: '',
        imageFile: null
      });
      setImagePreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      fetchMyRecipes();
      fetchIngredients();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create recipe');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (user?.isActive === false) {
      toast.error('Your account has been deactivated. You cannot edit recipes.');
      return;
    }
    
    if (editFormData.ingredients.length === 0) {
      toast.error('Please add at least one ingredient');
      return;
    }
    
    const formDataToSend = new FormData();
    
    formDataToSend.append('name', editFormData.name);
    formDataToSend.append('description', editFormData.description);
    formDataToSend.append('instructions', editFormData.instructions);
    formDataToSend.append('prepTime', editFormData.prepTime);
    formDataToSend.append('cookTime', editFormData.cookTime);
    formDataToSend.append('servings', editFormData.servings);
    
    const transformedIngredients = editFormData.ingredients.map(ing => ({
      ingredient: ing.ingredient,
      quantity: ing.quantity,
      unit: ing.unit
    }));
    formDataToSend.append('ingredients', JSON.stringify(transformedIngredients));
    
    if (editFormData.imageFile) {
      formDataToSend.append('image', editFormData.imageFile);
    } else if (editFileInputRef.current && editFileInputRef.current.files[0]) {
      formDataToSend.append('image', editFileInputRef.current.files[0]);
    }
    
    try {
      const response = await recipeService.updateRecipe(editingRecipeId, formDataToSend);
      toast.success('Recipe updated successfully!');
      
      setShowEditForm(false);
      setEditingRecipeId(null);
      resetEditForm();
      fetchMyRecipes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update recipe');
    }
  };

  const resetEditForm = () => {
    setEditFormData({
      name: '',
      description: '',
      instructions: '',
      prepTime: '',
      cookTime: '',
      servings: '',
      ingredients: [],
      image: '',
      imageFile: null,
      status: ''
    });
    setImagePreview('');
    if (editFileInputRef.current) {
      editFileInputRef.current.value = '';
    }
  };

  const handleEdit = (recipe) => {
    // Transform ingredients to the format expected by the form
    const transformedIngredients = recipe.ingredients.map(ing => ({
      ingredient: ing.ingredient?._id || ing.ingredient,
      name: ing.ingredient?.name || ing.name || '',
      quantity: ing.quantity || '',
      unit: ing.unit || ''
    }));

    setEditingRecipeId(recipe._id);
    setEditFormData({
      name: recipe.name || '',
      description: recipe.description || '',
      instructions: recipe.instructions || '',
      prepTime: recipe.prepTime || '',
      cookTime: recipe.cookTime || '',
      servings: recipe.servings || '',
      ingredients: transformedIngredients,
      image: recipe.image || '',
      imageFile: null,
      status: recipe.status || ''
    });
    setImagePreview(recipe.image || '');
    setShowEditForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      try {
        await recipeService.deleteRecipe(id);
        toast.success('Recipe deleted');
        fetchMyRecipes();
        if (currentRecipes.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        toast.error('Failed to delete recipe');
      }
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { bg: 'bg-amber-50', text: 'text-amber-600', label: 'Pending', icon: <FaRegClock className="text-amber-500" /> },
      approved: { bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Approved', icon: <FaCheckCircle className="text-emerald-500" /> },
      rejected: { bg: 'bg-red-50', text: 'text-red-600', label: 'Rejected', icon: <FaTimes className="text-red-500" /> },
    };
    return configs[status] || configs.pending;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
    hover: { scale: 1.02, transition: { duration: 0.2 } }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Deactivated Account Banner */}
        {user?.isActive === false && (
          <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-500 text-xl" />
              <div>
                <h3 className="font-semibold text-red-700">Account Deactivated</h3>
                <p className="text-sm text-red-600">
                  Your account has been deactivated by an administrator. You cannot create new recipes.
                  Please contact support for assistance.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <div className="relative mb-12">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg mb-4"
            >
              <FaBookOpen className="text-white text-2xl" />
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Recipe Collection</h1>
            <p className="text-gray-500">Create, manage, and share your delicious recipes with the world</p>
          </div>
        </div>

        {/* Add Recipe Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setShowEditForm(false);
            }}
            disabled={user?.isActive === false}
            className={`inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-lg ${
              user?.isActive === false ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {showCreateForm ? <FaTimes /> : <FaPlus />}
            {showCreateForm ? 'Cancel' : 'Add New Recipe'}
          </motion.button>
        </motion.div>

        {/* Create Recipe Form */}
        <AnimatePresence>
          {showCreateForm && user?.isActive !== false && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden border border-gray-100"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                    <FaTags className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Create New Recipe</h2>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Name *</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                        placeholder="e.g., Creamy Garlic Pasta"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Image</label>
                      <div className="flex items-center gap-4">
                        {imagePreview || formData.image ? (
                          <div className="relative group">
                            <img 
                              src={imagePreview || formData.image} 
                              alt="Preview" 
                              className="w-20 h-20 object-cover rounded-xl border-2 border-emerald-200"
                            />
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition shadow-md opacity-0 group-hover:opacity-100"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 transition bg-gray-50 hover:bg-gray-100">
                            <FaUpload className="text-gray-400 text-lg" />
                            <span className="text-xs text-gray-500 mt-1">Upload</span>
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleImageUpload}
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingImage}
                            />
                          </label>
                        )}
                        {uploadingImage && <FaSpinner className="animate-spin text-emerald-500 text-xl" />}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      rows="2"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Brief description of your recipe..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instructions *</label>
                    <textarea
                      value={formData.instructions}
                      onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                      required
                      rows="4"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Step by step instructions..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time</label>
                      <input
                        type="number"
                        value={formData.prepTime}
                        onChange={(e) => setFormData({ ...formData, prepTime: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Minutes"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cook Time</label>
                      <input
                        type="number"
                        value={formData.cookTime}
                        onChange={(e) => setFormData({ ...formData, cookTime: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Minutes"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Servings</label>
                      <input
                        type="number"
                        value={formData.servings}
                        onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="People"
                      />
                    </div>
                  </div>
                  
                  {/* Ingredients */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients *</label>
                    <div className="flex gap-2 mb-3">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          placeholder="Search or type ingredient..."
                          value={currentIngredient.ingredientName || currentIngredient.ingredient}
                          onChange={handleIngredientSearch}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        {searchResults.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border rounded-xl shadow-lg max-h-48 overflow-auto">
                            {searchResults.map(ing => (
                              <div
                                key={ing._id}
                                onClick={() => handleSelectIngredient(ing)}
                                className="px-4 py-2 hover:bg-gray-50 cursor-pointer transition"
                              >
                                {ing.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Qty"
                        value={currentIngredient.quantity}
                        onChange={(e) => setCurrentIngredient({ ...currentIngredient, quantity: e.target.value })}
                        className="w-24 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Unit"
                        value={currentIngredient.unit}
                        onChange={(e) => setCurrentIngredient({ ...currentIngredient, unit: e.target.value })}
                        className="w-28 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddIngredient}
                        className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition shadow-md"
                      >
                        Add
                      </button>
                    </div>
                    
                    {formData.ingredients.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                        {formData.ingredients.map((ing, idx) => (
                          <div key={idx} className="flex justify-between items-center p-2 bg-white rounded-lg shadow-sm">
                            <span className="text-gray-700">{ing.quantity} {ing.unit} - {ing.name || ing.ingredient}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveIngredient(idx)}
                              className="text-red-500 hover:text-red-700 transition p-1"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md"
                  >
                    Submit Recipe for Approval
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Recipe Form */}
        <AnimatePresence>
          {showEditForm && user?.isActive !== false && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden border border-emerald-200"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                    <FaEdit className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Edit Recipe</h2>
                  <span className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusConfig(editFormData.status).bg} ${getStatusConfig(editFormData.status).text}`}>
                    {getStatusConfig(editFormData.status).label}
                  </span>
                </div>
                
                <form onSubmit={handleEditSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Name *</label>
                      <input
                        type="text"
                        value={editFormData.name}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                        placeholder="e.g., Creamy Garlic Pasta"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Image</label>
                      <div className="flex items-center gap-4">
                        {imagePreview || editFormData.image ? (
                          <div className="relative group">
                            <img 
                              src={imagePreview || editFormData.image} 
                              alt="Preview" 
                              className="w-20 h-20 object-cover rounded-xl border-2 border-emerald-200"
                            />
                            <button
                              type="button"
                              onClick={removeEditImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition shadow-md opacity-0 group-hover:opacity-100"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 transition bg-gray-50 hover:bg-gray-100">
                            <FaUpload className="text-gray-400 text-lg" />
                            <span className="text-xs text-gray-500 mt-1">Upload</span>
                            <input
                              type="file"
                              ref={editFileInputRef}
                              onChange={handleEditImageUpload}
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingImage}
                            />
                          </label>
                        )}
                        {uploadingImage && <FaSpinner className="animate-spin text-emerald-500 text-xl" />}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                    <textarea
                      value={editFormData.description}
                      onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                      required
                      rows="2"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Brief description of your recipe..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instructions *</label>
                    <textarea
                      value={editFormData.instructions}
                      onChange={(e) => setEditFormData({ ...editFormData, instructions: e.target.value })}
                      required
                      rows="4"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Step by step instructions..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time</label>
                      <input
                        type="number"
                        value={editFormData.prepTime}
                        onChange={(e) => setEditFormData({ ...editFormData, prepTime: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Minutes"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cook Time</label>
                      <input
                        type="number"
                        value={editFormData.cookTime}
                        onChange={(e) => setEditFormData({ ...editFormData, cookTime: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Minutes"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Servings</label>
                      <input
                        type="number"
                        value={editFormData.servings}
                        onChange={(e) => setEditFormData({ ...editFormData, servings: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="People"
                      />
                    </div>
                  </div>
                  
                  {/* Edit Ingredients - FIXED */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients *</label>
                    <div className="flex gap-2 mb-3">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          placeholder="Search or type ingredient..."
                          value={editCurrentIngredient.ingredientName || editCurrentIngredient.ingredient}
                          onChange={handleEditIngredientSearch}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        {searchResults.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border rounded-xl shadow-lg max-h-48 overflow-auto">
                            {searchResults.map(ing => (
                              <div
                                key={ing._id}
                                onClick={() => handleEditSelectIngredient(ing)}
                                className="px-4 py-2 hover:bg-gray-50 cursor-pointer transition"
                              >
                                {ing.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Qty"
                        value={editCurrentIngredient.quantity}
                        onChange={(e) => setEditCurrentIngredient({ ...editCurrentIngredient, quantity: e.target.value })}
                        className="w-24 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Unit"
                        value={editCurrentIngredient.unit}
                        onChange={(e) => setEditCurrentIngredient({ ...editCurrentIngredient, unit: e.target.value })}
                        className="w-28 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleEditAddIngredient}
                        className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition shadow-md"
                      >
                        Add
                      </button>
                    </div>
                    
                    {editFormData.ingredients.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                        {editFormData.ingredients.map((ing, idx) => (
                          <div key={idx} className="flex justify-between items-center p-2 bg-white rounded-lg shadow-sm">
                            <span className="text-gray-700">{ing.quantity} {ing.unit} - {ing.name || ing.ingredient}</span>
                            <button
                              type="button"
                              onClick={() => handleEditRemoveIngredient(idx)}
                              className="text-red-500 hover:text-red-700 transition p-1"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md flex items-center justify-center gap-2"
                    >
                      <FaSave />
                      Update Recipe
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditForm(false);
                        setEditingRecipeId(null);
                        resetEditForm();
                      }}
                      className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recipes Grid with Pagination */}
        {recipes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaBookOpen className="text-gray-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No recipes yet</h3>
            <p className="text-gray-500 mb-4">Start your culinary journey by creating your first recipe</p>
            <button
              onClick={() => setShowCreateForm(true)}
              disabled={user?.isActive === false}
              className={`inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium ${
                user?.isActive === false ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              Create a recipe <FaArrowRight />
            </button>
          </motion.div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {currentRecipes.map((recipe) => {
                const statusConfig = getStatusConfig(recipe.status);
                return (
                  <motion.div
                    key={recipe._id}
                    variants={cardVariants}
                    whileHover="hover"
                    className="group relative bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
                  >
                    {/* Image Section */}
                    <div className="relative h-48 overflow-hidden">
                      {recipe.image ? (
                        <>
                          <img 
                            src={recipe.image} 
                            alt={recipe.name} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                          <FaUtensils className="text-white text-5xl opacity-50" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full ${statusConfig.bg} shadow-sm`}>
                        {statusConfig.icon}
                        <span className={`text-xs font-medium ${statusConfig.text}`}>{statusConfig.label}</span>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="absolute top-3 right-3 flex gap-2">
                        <Link
                          to={`/recipes/${recipe._id}`}
                          className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-emerald-600 transition shadow-md"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleEdit(recipe)}
                          className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-emerald-600 transition shadow-md"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(recipe._id)}
                          className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-red-600 transition shadow-md"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Content Section */}
                    <div className="p-5">
                      <Link to={`/recipes/${recipe._id}`}>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition line-clamp-1">
                          {recipe.name}
                        </h3>
                      </Link>
                      
                      <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                        {recipe.description?.substring(0, 80)}...
                      </p>
                      
                      {/* Stats */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-gray-500 text-xs">
                            <FaRegClock className="text-emerald-500" />
                            <span>{recipe.prepTime + recipe.cookTime}m</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500 text-xs">
                            <FaUtensils className="text-emerald-500" />
                            <span>{recipe.servings}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500 text-xs">
                            <FaStar className="text-yellow-500" />
                            <span>{recipe.averageRating?.toFixed(1) || '0'}</span>
                          </div>
                        </div>
                        <Link 
                          to={`/recipes/${recipe._id}`}
                          className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <FaArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center items-center gap-2 mt-10"
              >
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-emerald-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`w-9 h-9 rounded-lg font-medium transition-all ${
                            currentPage === pageNum
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-emerald-300'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    } else if (
                      (pageNum === currentPage - 2 && currentPage > 3) ||
                      (pageNum === currentPage + 2 && currentPage < totalPages - 2)
                    ) {
                      return (
                        <span key={pageNum} className="w-9 h-9 flex items-center justify-center text-gray-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-emerald-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyRecipesPage;