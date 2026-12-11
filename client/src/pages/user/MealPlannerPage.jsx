import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMealPlan } from '../../context/MealPlanContext';
import { useAuth } from '../../context/AuthContext';
import recipeService from '../../services/recipeService';
import { 
  FaCalendarAlt, 
  FaPlus, 
  FaTrash, 
  FaEdit, 
  FaCopy, 
  FaShoppingCart,
  FaArrowLeft,
  FaArrowRight,
  FaUtensils,
  FaClock,
  FaStar,
  FaTimes,
  FaCheck,
  FaFire,
  FaSearch
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const MealPlannerPage = () => {
  const { user } = useAuth();
  const {
    mealPlans,
    currentPlan,
    loading,
    getMealPlan,
    createMealPlan,
    updateMealPlan,
    deleteMealPlan,
    addMealToPlan,
    updateMealInPlan,
    removeMealFromPlan,
    generateShoppingList,
    copyMealPlan,
    setCurrentPlan,
    fetchMealPlans,
  } = useMealPlan();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('weekly');
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [editingMeal, setEditingMeal] = useState(null);
  const [recipeSearchTerm, setRecipeSearchTerm] = useState('');
  const [recipeSearchResults, setRecipeSearchResults] = useState([]);
  const [isSearchingRecipe, setIsSearchingRecipe] = useState(false);
  const [showRecipeDropdown, setShowRecipeDropdown] = useState(false);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
  });
  const [mealForm, setMealForm] = useState({
    date: '',
    mealType: 'dinner',
    recipeId: '',
    recipeName: '',
    recipeImage: '',
    notes: '',
    servings: 1,
  });

  const mealTypes = [
    { value: 'breakfast', label: '🍳 Breakfast', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'lunch', label: '🥗 Lunch', color: 'bg-green-100 text-green-700' },
    { value: 'dinner', label: '🍽️ Dinner', color: 'bg-blue-100 text-blue-700' },
    { value: 'snack', label: '🍿 Snack', color: 'bg-purple-100 text-purple-700' },
  ];

  // Search recipes as user types
  useEffect(() => {
    const searchRecipes = async () => {
      if (recipeSearchTerm.length < 2) {
        setRecipeSearchResults([]);
        setShowRecipeDropdown(false);
        return;
      }

      setIsSearchingRecipe(true);
      try {
        const data = await recipeService.getAllRecipes(1, 50);
        const filtered = data.recipes.filter(recipe =>
          recipe.name.toLowerCase().includes(recipeSearchTerm.toLowerCase())
        );
        setRecipeSearchResults(filtered.slice(0, 10));
        setShowRecipeDropdown(true);
      } catch (error) {
        console.error('Failed to search recipes:', error);
      } finally {
        setIsSearchingRecipe(false);
      }
    };

    const debounceTimer = setTimeout(searchRecipes, 300);
    return () => clearTimeout(debounceTimer);
  }, [recipeSearchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowRecipeDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectRecipe = (recipe) => {
    setMealForm({
      ...mealForm,
      recipeId: recipe._id,
      recipeName: recipe.name,
      recipeImage: recipe.image || '',
    });
    setRecipeSearchTerm(recipe.name);
    setShowRecipeDropdown(false);
    setRecipeSearchResults([]);
  };

  // Get days for current week
  const getWeekDays = () => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  };

  // Get meals for a specific date
  const getMealsForDate = (date) => {
    if (!currentPlan || !currentPlan.meals) return [];
    return currentPlan.meals.filter(m => 
      new Date(m.date).toDateString() === date.toDateString()
    );
  };

  // Navigation
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!planForm.name) {
      toast.error('Please enter a plan name');
      return;
    }

    const today = new Date();
    const startDate = today.toISOString().split('T')[0];
    
    // Set end date to 30 days from now (default monthly plan)
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 30);
    
    const planData = {
      name: planForm.name,
      description: planForm.description || '',
      startDate: startDate,
      endDate: endDate.toISOString().split('T')[0],
    };

    const plan = await createMealPlan(planData);
    if (plan) {
      setShowCreatePlan(false);
      setPlanForm({ name: '', description: '' });
      await getMealPlan(plan._id);
      setCurrentPlan(plan);
    }
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();
    if (!mealForm.recipeId) {
      toast.error('Please select a recipe');
      return;
    }

    const success = await addMealToPlan(currentPlan._id, {
      date: mealForm.date,
      mealType: mealForm.mealType,
      recipeId: mealForm.recipeId,
      notes: mealForm.notes,
      servings: mealForm.servings,
    });
    
    if (success) {
      setShowAddMeal(false);
      setMealForm({ date: '', mealType: 'dinner', recipeId: '', recipeName: '', recipeImage: '', notes: '', servings: 1 });
      setRecipeSearchTerm('');
      setRecipeSearchResults([]);
      await getMealPlan(currentPlan._id);
    }
  };

  const handleDeletePlan = async () => {
    if (window.confirm('Are you sure you want to delete this meal plan?')) {
      await deleteMealPlan(currentPlan._id);
      setCurrentPlan(null);
      await fetchMealPlans();
    }
  };

  const handleGenerateShoppingList = async () => {
    await generateShoppingList(currentPlan._id);
  };

  const handleCopyPlan = async () => {
    const newName = `${currentPlan.name} (Copy)`;
    await copyMealPlan(currentPlan._id, newName);
  };

  const handleSelectDate = (date) => {
    setSelectedDate(date);
    setMealForm({ ...mealForm, date: date.toISOString().split('T')[0] });
    setShowAddMeal(true);
  };

  const handleEditMeal = (meal) => {
    setEditingMeal(meal);
    setMealForm({
      date: new Date(meal.date).toISOString().split('T')[0],
      mealType: meal.mealType,
      recipeId: meal.recipe._id,
      recipeName: meal.recipe.name,
      recipeImage: meal.recipe.image || '',
      notes: meal.notes || '',
      servings: meal.servings || 1,
    });
    setRecipeSearchTerm(meal.recipe.name);
    setShowAddMeal(true);
  };

  const handleDeleteMeal = async (mealId) => {
    if (window.confirm('Remove this meal from the plan?')) {
      await removeMealFromPlan(currentPlan._id, mealId);
      await getMealPlan(currentPlan._id);
    }
  };

  const handleToggleComplete = async (meal) => {
    await updateMealInPlan(currentPlan._id, meal._id, {
      isCompleted: !meal.isCompleted,
    });
    await getMealPlan(currentPlan._id);
  };

  const weekDays = getWeekDays();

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
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
              <FaCalendarAlt className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Meal Planner</h1>
              <p className="text-gray-500 text-sm">Plan your meals for the week</p>
            </div>
          </div>
          {!currentPlan ? (
            <button
              onClick={() => setShowCreatePlan(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition shadow-md flex items-center gap-2"
            >
              <FaPlus /> Create Plan
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleCopyPlan}
                className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition flex items-center gap-2 text-sm"
              >
                <FaCopy /> Copy
              </button>
              <button
                onClick={handleGenerateShoppingList}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center gap-2 text-sm"
              >
                <FaShoppingCart /> Shopping List
              </button>
              <button
                onClick={() => setShowCreatePlan(true)}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition flex items-center gap-2 text-sm"
              >
                <FaEdit /> Edit Plan
              </button>
              <button
                onClick={handleDeletePlan}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition flex items-center gap-2 text-sm"
              >
                <FaTrash /> Delete
              </button>
            </div>
          )}
        </div>

        {/* Plan Selector */}
        {mealPlans.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentPlan(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                !currentPlan ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Plans
            </button>
            {mealPlans.map(plan => (
              <button
                key={plan._id}
                onClick={() => {
                  setCurrentPlan(plan);
                  getMealPlan(plan._id);
                }}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  currentPlan?._id === plan._id ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {plan.name}
              </button>
            ))}
          </div>
        )}

        {!currentPlan ? (
          // Show all plans or create new
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mealPlans.map(plan => (
              <motion.div
                key={plan._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{plan.description || 'No description'}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <span>📅 {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}</span>
                  <span>🍽️ {plan.totalMeals || 0} meals</span>
                </div>
                <button
                  onClick={() => {
                    setCurrentPlan(plan);
                    getMealPlan(plan._id);
                  }}
                  className="w-full py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition"
                >
                  View Plan
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          // Show calendar with meals
          <>
            {/* Plan Info */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 mb-6">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{currentPlan.name}</h2>
                  {currentPlan.description && (
                    <p className="text-gray-500">{currentPlan.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>📅 Started: {new Date(currentPlan.startDate).toLocaleDateString()}</span>
                    <span>✅ {currentPlan.completedMeals || 0}/{currentPlan.totalMeals || 0} completed</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddMeal(true)}
                    className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition flex items-center gap-2 text-sm"
                  >
                    <FaPlus /> Add Meal
                  </button>
                </div>
              </div>
            </div>

            {/* Calendar Navigation */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPreviousWeek}
                  className="p-2 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaArrowLeft />
                </button>
                <span className="font-semibold text-gray-800">
                  {weekDays[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - 
                  {weekDays[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <button
                  onClick={goToNextWeek}
                  className="p-2 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaArrowRight />
                </button>
              </div>
              <button
                onClick={goToToday}
                className="px-4 py-1.5 bg-gray-200 rounded-lg hover:bg-gray-300 transition text-sm"
              >
                Today
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2 mb-6">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center font-medium text-gray-500 text-sm py-2">
                  {day}
                </div>
              ))}
              {weekDays.map((date, index) => {
                const meals = getMealsForDate(date);
                const isToday = date.toDateString() === new Date().toDateString();
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className={`min-h-[120px] rounded-xl border-2 p-2 cursor-pointer hover:shadow-md transition ${
                      isToday ? 'border-emerald-500 bg-emerald-50' :
                      isWeekend ? 'border-gray-200 bg-gray-50' :
                      'border-gray-200 bg-white'
                    }`}
                    onClick={() => handleSelectDate(date)}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-sm font-semibold ${isToday ? 'text-emerald-600' : 'text-gray-700'}`}>
                        {date.getDate()}
                      </span>
                      {meals.length > 0 && (
                        <span className="text-xs bg-emerald-100 text-emerald-700 rounded-full px-1.5">
                          {meals.length}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 space-y-1">
                      {meals.map(meal => {
                        const mealType = mealTypes.find(m => m.value === meal.mealType);
                        return (
                          <div
                            key={meal._id}
                            className={`text-xs p-1 rounded ${mealType?.color || 'bg-gray-100'} ${meal.isCompleted ? 'opacity-50 line-through' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditMeal(meal);
                            }}
                          >
                            {mealType?.label.split(' ')[0]} {meal.recipe?.name?.substring(0, 10)}...
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Meals List */}
            {currentPlan.meals && currentPlan.meals.length > 0 && (
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FaUtensils className="text-emerald-500" />
                  All Meals ({currentPlan.meals.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {currentPlan.meals.map(meal => {
                    const mealType = mealTypes.find(m => m.value === meal.mealType);
                    return (
                      <div
                        key={meal._id}
                        className={`flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition ${
                          meal.isCompleted ? 'bg-gray-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <button
                            onClick={() => handleToggleComplete(meal)}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                              meal.isCompleted ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-emerald-500'
                            }`}
                          >
                            {meal.isCompleted && <FaCheck className="text-white text-xs" />}
                          </button>
                          <div>
                            <p className={`font-medium ${meal.isCompleted ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                              {meal.recipe?.name}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span className={mealType?.color}>{mealType?.label}</span>
                              <span>• {new Date(meal.date).toLocaleDateString()}</span>
                              <span>• {meal.servings} servings</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEditMeal(meal)}
                            className="p-2 text-gray-400 hover:text-emerald-600 transition"
                          >
                            <FaEdit className="text-sm" />
                          </button>
                          <button
                            onClick={() => handleDeleteMeal(meal._id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition"
                          >
                            <FaTrash className="text-sm" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create/Edit Plan Modal */}
      <AnimatePresence>
        {showCreatePlan && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  {currentPlan ? 'Edit Meal Plan' : 'Create Meal Plan'}
                </h2>
                <button
                  onClick={() => setShowCreatePlan(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleCreatePlan}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name *</label>
                    <input
                      type="text"
                      value={planForm.name || currentPlan?.name || ''}
                      onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="e.g., Monthly Meal Plan"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={planForm.description || currentPlan?.description || ''}
                      onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                      rows="2"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Optional description..."
                    />
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3 text-sm text-gray-600">
                    <p>📅 This plan will start from today and you can add meals for any date.</p>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition"
                  >
                    {currentPlan ? 'Update Plan' : 'Create Plan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreatePlan(false)}
                    className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Meal Modal */}
      <AnimatePresence>
        {showAddMeal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingMeal ? 'Edit Meal' : 'Add Meal'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddMeal(false);
                    setEditingMeal(null);
                    setMealForm({ date: '', mealType: 'dinner', recipeId: '', recipeName: '', recipeImage: '', notes: '', servings: 1 });
                    setRecipeSearchTerm('');
                    setRecipeSearchResults([]);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleAddMeal}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                    <input
                      type="date"
                      value={mealForm.date}
                      onChange={(e) => setMealForm({ ...mealForm, date: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type *</label>
                    <select
                      value={mealForm.mealType}
                      onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {mealTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Recipe *</label>
                    <div className="relative" ref={dropdownRef}>
                      <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          placeholder="Search for a recipe..."
                          value={recipeSearchTerm}
                          onChange={(e) => setRecipeSearchTerm(e.target.value)}
                          onFocus={() => {
                            if (recipeSearchTerm.length >= 2) {
                              setShowRecipeDropdown(true);
                            }
                          }}
                          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        {isSearchingRecipe && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-500"></div>
                          </div>
                        )}
                      </div>
                      
                      {/* Dropdown Results */}
                      {showRecipeDropdown && recipeSearchResults.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          {recipeSearchResults.map((recipe) => (
                            <button
                              key={recipe._id}
                              type="button"
                              onClick={() => handleSelectRecipe(recipe)}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 transition flex items-center gap-3 border-b border-gray-100 last:border-b-0"
                            >
                              {recipe.image ? (
                                <img 
                                  src={recipe.image} 
                                  alt={recipe.name} 
                                  className="w-10 h-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                                  <FaUtensils className="text-white text-sm" />
                                </div>
                              )}
                              <div className="flex-1">
                                <p className="font-medium text-gray-800">{recipe.name}</p>
                                <p className="text-xs text-gray-500">
                                  ⭐ {recipe.averageRating?.toFixed(1) || 'No ratings'} • {recipe.prepTime + recipe.cookTime} min
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {showRecipeDropdown && recipeSearchTerm.length >= 2 && recipeSearchResults.length === 0 && !isSearchingRecipe && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-center">
                          <p className="text-gray-500 text-sm">No recipes found matching "{recipeSearchTerm}"</p>
                        </div>
                      )}
                    </div>
                    {mealForm.recipeName && (
                      <div className="mt-2 p-2 bg-emerald-50 rounded-lg flex items-center gap-2">
                        <FaCheck className="text-emerald-500 text-sm" />
                        <span className="text-sm text-gray-700">Selected: <strong>{mealForm.recipeName}</strong></span>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Servings</label>
                    <input
                      type="number"
                      value={mealForm.servings}
                      onChange={(e) => setMealForm({ ...mealForm, servings: parseInt(e.target.value) })}
                      min="1"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea
                      value={mealForm.notes}
                      onChange={(e) => setMealForm({ ...mealForm, notes: e.target.value })}
                      rows="2"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Optional notes..."
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition"
                  >
                    {editingMeal ? 'Update Meal' : 'Add Meal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddMeal(false);
                      setEditingMeal(null);
                      setMealForm({ date: '', mealType: 'dinner', recipeId: '', recipeName: '', recipeImage: '', notes: '', servings: 1 });
                      setRecipeSearchTerm('');
                      setRecipeSearchResults([]);
                    }}
                    className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MealPlannerPage;