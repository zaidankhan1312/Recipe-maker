// src/pages/home/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import HeroSection from '../../components/home/HeroSection';
import FeaturesSection from '../../components/home/FeaturesSection';
import RecentRecipesSection from '../../components/home/RecentRecipesSection';
import UserDashboardStats from '../../components/home/UserDashboardStats';
import AboutPreviewSection from '../../components/home/AboutPreviewSection';
import recipeService from '../../services/recipeService.js';
import MealPlanPreview from '../../components/home/MealPlanPreview';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [recentRecipes, setRecentRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentRecipes();
  }, []);

  const fetchRecentRecipes = async () => {
    try {
      const data = await recipeService.getAllRecipes(1, 6);
      console.log('Fetched recipes:', data);
      setRecentRecipes(data.recipes || []);
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
      setRecentRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4">
      <HeroSection />
      
      {/* About Preview Section - Below Hero */}
      <AboutPreviewSection />
      
      <div className='mt-30'>
        {isAuthenticated && <MealPlanPreview />}
        <RecentRecipesSection recipes={recentRecipes} loading={loading} />
        <FeaturesSection />
        {isAuthenticated && <UserDashboardStats />}
      </div>
    </div>
  );
};

export default HomePage;