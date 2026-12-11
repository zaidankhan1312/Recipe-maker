import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import aboutService from '../../services/aboutService';
import { FaUtensils, FaUsers, FaStar, FaLeaf, FaArrowRight, FaSpinner } from 'react-icons/fa';

const AboutPreviewSection = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const response = await aboutService.getAboutData();
      if (response.success) {
        setAboutData(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch about data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <FaSpinner className="animate-spin text-emerald-500 text-3xl" />
      </div>
    );
  }

  const { stats } = aboutData || {};

  return (
    <section className="py-16 bg-linear-to-r from-emerald-50 to-teal-50 rounded-3xl my-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full mb-4 shadow-sm">
            <span className="text-emerald-600 text-sm font-medium">About RecipeMaker</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Empowering <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-600">Home Cooks</span> Worldwide
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            RecipeMaker helps you discover amazing recipes, share your culinary creations, 
            and connect with food lovers from around the world.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
            <div className="text-3xl text-emerald-500 mb-2 flex justify-center">
              <FaUtensils />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalRecipes || 0}+</p>
            <p className="text-sm text-gray-500">Recipes</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
            <div className="text-3xl text-emerald-500 mb-2 flex justify-center">
              <FaUsers />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}+</p>
            <p className="text-sm text-gray-500">Members</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
            <div className="text-3xl text-emerald-500 mb-2 flex justify-center">
              <FaStar />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.averageRating || 0}</p>
            <p className="text-sm text-gray-500">Avg Rating</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
            <div className="text-3xl text-emerald-500 mb-2 flex justify-center">
              <FaLeaf />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalIngredients || 0}+</p>
            <p className="text-sm text-gray-500">Ingredients</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition shadow-md hover:shadow-lg"
          >
            Learn More About Us
            <FaArrowRight className="text-sm" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AboutPreviewSection;