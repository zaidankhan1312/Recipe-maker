import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMealPlan } from '../../context/MealPlanContext';
import { useAuth } from '../../context/AuthContext';
import { 
  FaCalendarAlt, 
  FaUtensils, 
  FaClock, 
  FaArrowRight, 
  FaFire,
  FaChevronRight,
  FaRegCalendar,
  FaStar
} from 'react-icons/fa';

const MealPlanPreview = () => {
  const { isAuthenticated } = useAuth();
  const { summary, fetchSummary } = useMealPlan();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSummary();
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated || loading) {
    return null;
  }

  const todayMeals = summary?.todayMeals || [];
  const upcomingMeals = summary?.upcomingMeals || [];

  if (todayMeals.length === 0 && upcomingMeals.length === 0) {
    return null;
  }

  const mealTypeConfig = {
    breakfast: { icon: '🌅', label: 'Breakfast', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
    lunch: { icon: '🥗', label: 'Lunch', color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700' },
    dinner: { icon: '🌙', label: 'Dinner', color: 'from-blue-400 to-indigo-500', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    snack: { icon: '🍿', label: 'Snack', color: 'from-purple-400 to-pink-500', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-12"
    >
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-shadow duration-300">
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <FaRegCalendar className="text-white text-2xl" />
            </div>
            <div>
              <h3 className="font-bold text-white text-xl">Today's Meal Plan</h3>
              <p className="text-white/80 text-sm">Your meals planned for today</p>
            </div>
          </div>
          <Link
            to="/meal-planner"
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition text-sm font-medium"
          >
            View Full Planner <FaArrowRight className="text-xs" />
          </Link>
        </div>

        {/* Content */}
        <div className="p-6">
          {todayMeals.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUtensils className="text-gray-400 text-4xl" />
              </div>
              <p className="text-gray-500 font-medium text-lg">No meals planned for today</p>
              <p className="text-sm text-gray-400 mt-1">Start planning your meals to stay organized</p>
              <Link 
                to="/meal-planner" 
                className="inline-flex items-center gap-2 mt-4 text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Plan your meals <FaArrowRight className="text-xs" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {todayMeals.slice(0, 4).map((meal, index) => {
                const config = mealTypeConfig[meal.mealType] || mealTypeConfig.lunch;
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Image */}
                    <div className="relative h-40 overflow-hidden bg-gray-100">
                      {meal.recipe?.image ? (
                        <img 
                          src={meal.recipe.image} 
                          alt={meal.recipe.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                          <FaUtensils className="text-white text-5xl opacity-50" />
                        </div>
                      )}
                      {/* Meal Type Badge */}
                      <div className={`absolute top-3 left-3 ${config.bg} border ${config.border} rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-sm`}>
                        <span className="text-sm">{config.icon}</span>
                        <span className={`text-xs font-medium ${config.text}`}>{config.label}</span>
                      </div>
                      {/* Rating Badge */}
                      {meal.recipe?.averageRating > 0 && (
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 shadow-sm">
                          <FaStar className="text-yellow-500 text-xs" />
                          <span className="text-xs font-semibold text-gray-700">{meal.recipe.averageRating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-gray-800 text-sm group-hover:text-emerald-600 transition line-clamp-1">
                          {meal.recipe?.name || 'Unknown Recipe'}
                        </h4>
                        <div className={`w-6 h-6 rounded-full bg-linear-to-r ${config.color} flex items-center justify-center text-white text-[10px] font-bold shadow-sm shrink-0`}>
                          {meal.servings || 1}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        {meal.recipe?.prepTime && (
                          <span className="flex items-center gap-1">
                            <FaClock className="text-emerald-500 text-[10px]" />
                            {meal.recipe.prepTime + meal.recipe.cookTime}m
                          </span>
                        )}
                        {meal.recipe?.averageRating > 0 && (
                          <span className="flex items-center gap-1">
                            <FaStar className="text-yellow-500 text-[10px]" />
                            {meal.recipe.averageRating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/recipes/${meal.recipe?._id}`}
                        className="mt-3 text-xs text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        View Recipe <FaChevronRight className="text-[10px]" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {upcomingMeals.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-2 mb-4">
                <FaClock className="text-emerald-500" />
                <p className="text-sm font-medium text-gray-700">
                  Upcoming Meals ({upcomingMeals.length})
                </p>
                <span className="text-xs text-gray-400">• This week</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {upcomingMeals.slice(0, 8).map((meal, index) => {
                  const config = mealTypeConfig[meal.mealType] || mealTypeConfig.lunch;
                  const dayName = new Date(meal.date).toLocaleDateString('en-US', { weekday: 'short' });
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className={`${config.bg} border ${config.border} rounded-xl px-3 py-2 flex items-center gap-2 text-xs shadow-sm`}
                    >
                      <span className="text-sm">{config.icon}</span>
                      <span className="font-medium text-gray-700">{meal.recipe?.name}</span>
                      <span className="text-gray-400">• {dayName}</span>
                    </motion.div>
                  );
                })}
                {upcomingMeals.length > 8 && (
                  <div className="bg-gray-100 rounded-xl px-3 py-2 text-xs text-gray-500">
                    +{upcomingMeals.length - 8} more
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Stats */}
          {todayMeals.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <FaFire className="text-orange-500 text-sm" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{todayMeals.length}</p>
                    <p className="text-xs text-gray-500">Today's meals</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                    <FaUtensils className="text-emerald-500 text-sm" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{upcomingMeals.length}</p>
                    <p className="text-xs text-gray-500">Upcoming</p>
                  </div>
                </div>
              </div>
              <Link
                to="/meal-planner"
                className="inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition"
              >
                Full Planner <FaChevronRight className="text-xs" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MealPlanPreview;