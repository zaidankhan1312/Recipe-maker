import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import mealPlanService from '../services/mealPlanService';
import toast from 'react-hot-toast';

const MealPlanContext = createContext({});

export const useMealPlan = () => useContext(MealPlanContext);

const initialSummary = {
  totalPlans: 0,
  activePlans: 0,
  todayMeals: [],
  upcomingMeals: [],
};

export const MealPlanProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [mealPlans, setMealPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(false);

  // Wipe all meal-plan state from memory. Must run on logout AND before
  // fetching a new user's data, otherwise a previous user's currentPlan /
  // mealPlans can still be sitting in context and get shown to the next user.
  const resetState = () => {
    setMealPlans([]);
    setCurrentPlan(null);
    setSummary(initialSummary);
  };

  // Fetch all meal plans
  const fetchMealPlans = async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const data = await mealPlanService.getMealPlans();
      if (data.success) {
        setMealPlans(data.mealPlans);
      }
    } catch (error) {
      console.error('Failed to fetch meal plans:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch meal plan summary
  const fetchSummary = async () => {
    if (!isAuthenticated) return;

    try {
      const data = await mealPlanService.getMealPlanSummary();
      if (data.success) {
        setSummary(data.summary);
      }
    } catch (error) {
      console.error('Failed to fetch meal plan summary:', error);
    }
  };

  // Get single meal plan
  const getMealPlan = async (id) => {
    try {
      const data = await mealPlanService.getMealPlanById(id);
      if (data.success) {
        setCurrentPlan(data.mealPlan);
        return data.mealPlan;
      }
    } catch (error) {
      toast.error('Failed to load meal plan');
      return null;
    }
  };

  // Create meal plan
  const createMealPlan = async (planData) => {
    try {
      const data = await mealPlanService.createMealPlan(planData);
      if (data.success) {
        setMealPlans([data.mealPlan, ...mealPlans]);
        toast.success('Meal plan created');
        return data.mealPlan;
      }
    } catch (error) {
      toast.error('Failed to create meal plan');
      return null;
    }
  };

  // Update meal plan
  const updateMealPlan = async (id, updates) => {
    try {
      const data = await mealPlanService.updateMealPlan(id, updates);
      if (data.success) {
        setMealPlans(mealPlans.map(p => p._id === id ? data.mealPlan : p));
        if (currentPlan && currentPlan._id === id) {
          setCurrentPlan(data.mealPlan);
        }
        toast.success('Meal plan updated');
        return true;
      }
    } catch (error) {
      toast.error('Failed to update meal plan');
      return false;
    }
  };

  // Delete meal plan
  const deleteMealPlan = async (id) => {
    try {
      const data = await mealPlanService.deleteMealPlan(id);
      if (data.success) {
        setMealPlans(mealPlans.filter(p => p._id !== id));
        if (currentPlan && currentPlan._id === id) {
          setCurrentPlan(null);
        }
        toast.success('Meal plan deleted');
        return true;
      }
    } catch (error) {
      toast.error('Failed to delete meal plan');
      return false;
    }
  };

  // Add meal to plan
  const addMealToPlan = async (planId, mealData) => {
    try {
      const data = await mealPlanService.addMealToPlan(planId, mealData);
      if (data.success) {
        if (currentPlan && currentPlan._id === planId) {
          setCurrentPlan(data.mealPlan);
        }
        setMealPlans(mealPlans.map(p => p._id === planId ? data.mealPlan : p));
        toast.success('Meal added');
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add meal');
      return false;
    }
  };

  // Update meal in plan
  const updateMealInPlan = async (planId, mealId, updates) => {
    try {
      const data = await mealPlanService.updateMealInPlan(planId, mealId, updates);
      if (data.success) {
        if (currentPlan && currentPlan._id === planId) {
          setCurrentPlan(data.mealPlan);
        }
        setMealPlans(mealPlans.map(p => p._id === planId ? data.mealPlan : p));
        toast.success('Meal updated');
        return true;
      }
    } catch (error) {
      toast.error('Failed to update meal');
      return false;
    }
  };

  // Remove meal from plan
  const removeMealFromPlan = async (planId, mealId) => {
    try {
      const data = await mealPlanService.removeMealFromPlan(planId, mealId);
      if (data.success) {
        if (currentPlan && currentPlan._id === planId) {
          setCurrentPlan(data.mealPlan);
        }
        setMealPlans(mealPlans.map(p => p._id === planId ? data.mealPlan : p));
        toast.success('Meal removed');
        return true;
      }
    } catch (error) {
      toast.error('Failed to remove meal');
      return false;
    }
  };

  // Generate shopping list
  const generateShoppingList = async (planId) => {
    try {
      const data = await mealPlanService.generateShoppingList(planId);
      if (data.success) {
        toast.success(data.message);
        return data;
      }
    } catch (error) {
      toast.error('Failed to generate shopping list');
      return null;
    }
  };

  // Copy meal plan
  const copyMealPlan = async (planId, name) => {
    try {
      const data = await mealPlanService.copyMealPlan(planId, name);
      if (data.success) {
        setMealPlans([data.mealPlan, ...mealPlans]);
        toast.success('Meal plan copied');
        return data.mealPlan;
      }
    } catch (error) {
      toast.error('Failed to copy meal plan');
      return null;
    }
  };

  // Runs whenever auth state OR the logged-in user's id changes.
  // This is the fix: reset state immediately (covers logout), then fetch
  // fresh data only for the currently authenticated user.
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      resetState();
      fetchMealPlans();
      fetchSummary();
    } else {
      resetState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  const value = {
    mealPlans,
    currentPlan,
    summary,
    loading,
    fetchMealPlans,
    fetchSummary,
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
  };

  return (
    <MealPlanContext.Provider value={value}>
      {children}
    </MealPlanContext.Provider>
  );
};