import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaGithub, FaTwitter, FaInstagram, FaHeart } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-linear-to-r from-gray-900 to-gray-800 text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">🍳</span>
              <span className="text-xl font-bold">RecipeMaker</span>
            </div>
            <p className="text-gray-400">
              Discover delicious recipes or find recipes with ingredients you have in your kitchen.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/recipes" className="text-gray-400 hover:text-orange-400 transition">Browse Recipes</Link></li>
              <li><Link to="/find-by-ingredients" className="text-gray-400 hover:text-orange-400 transition">Find by Ingredients</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-orange-400 transition">About Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li><Link to="/faq" className="text-gray-400 hover:text-orange-400 transition">FAQ</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-orange-400 transition">Contact</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-orange-400 transition">Privacy Policy</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-orange-400 transition text-2xl">
                <FaGithub />
              </a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition text-2xl">
                <FaTwitter />
              </a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition text-2xl">
                <FaInstagram />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p className="flex items-center justify-center">
            Made with <FaHeart className="text-red-500 mx-1" /> by RecipeMaker Team
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;