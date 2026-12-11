import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { ShoppingListProvider } from './context/ShoppingListContext';
import { PantryProvider } from './context/PantryContext';
import { MealPlanProvider } from './context/MealPlanContext';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';

// Layouts
import MainLayout from './components/layout/MainLayout';
import UserLayout from './components/layout/UserLayout';
import AdminLayout from './components/layout/AdminLayout';

// Public Pages
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import RecipeDetailPage from './pages/recipes/RecipeDetailPage';
import RecipesPage from './pages/recipes/RecipesPage';
import FindByIngredientsPage from './pages/recipes/FindByIngredientsPage';

// User Pages
import DashboardPage from './pages/user/DashboardPage';
import ProfilePage from './pages/user/ProfilePage';  // ← Original profile page (keep this)
import MyRecipesPage from './pages/user/MyRecipesPage';
import MyFavoritesPage from './pages/user/MyFavoritesPage';
import MyHistoryPage from './pages/user/MyHistoryPage';
import MyReviewsPage from './pages/user/MyReviewsPage';
import ShoppingListPage from './pages/user/ShoppingListPage';
import PantryPage from './pages/user/PantryPage';
import MealPlannerPage from './pages/user/MealPlannerPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminRecipesPage from './pages/admin/AdminRecipesPage';
import AdminIngredientsPage from './pages/admin/AdminIngredientsPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';

// NEW SOCIAL FEATURE PAGES
import FeedPage from './pages/profile/FeedPage';

// RENAMED: Social Profile Page (from profile folder)
import SocialProfilePage from './pages/profile/SocialProfilePage';
import EditProfilePage from './pages/profile/EditProfilePage';
import FollowingPage from './pages/FollowingPage';
import AboutPage from './pages/AboutPage';
function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <ShoppingListProvider>
          <PantryProvider>
            <MealPlanProvider>
          
                <Toaster position="top-right" />
                <Routes>
                  {/* Public Routes with MainLayout (has Navbar) */}
                  <Route path="/" element={<MainLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="following" element={<FollowingPage />} />
                    <Route path="feed" element={<FeedPage />} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                    <Route path="recipes" element={<RecipesPage />} />
                    <Route path="recipes/:id" element={<RecipeDetailPage />} />
                    <Route path="find-by-ingredients" element={<FindByIngredientsPage />} />
                    <Route path="about" element={<AboutPage />} />
                    {/* NEW SOCIAL ROUTES */}
                    <Route path="profile/:userId" element={<SocialProfilePage />} />
                    <Route path="profile/edit" element={<EditProfilePage />} />
                  </Route>

                  {/* User Routes with UserLayout (has Sidebar, no Navbar) */}
                  <Route path="/" element={
                    <PrivateRoute>
                      <UserLayout />
                    </PrivateRoute>
                  }>
                    <Route path="dashboard" element={<DashboardPage />} />
                    {/* Use the original profile page for /profile */}
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="my-recipes" element={<MyRecipesPage />} />
                    <Route path="my-favorites" element={<MyFavoritesPage />} />
                    <Route path="my-history" element={<MyHistoryPage />} />
                    <Route path="my-reviews" element={<MyReviewsPage />} />
                    <Route path="shopping-list" element={<ShoppingListPage />} />
                    <Route path="pantry" element={<PantryPage />} />
                    <Route path="meal-planner" element={<MealPlannerPage />} />
                   
                    
                    
                  </Route>

                  {/* Admin Routes */}
                  <Route path="/admin" element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="recipes" element={<AdminRecipesPage />} />
                    <Route path="ingredients" element={<AdminIngredientsPage />} />
                    <Route path="reviews" element={<AdminReviewsPage />} />
                  </Route>
                </Routes>
              
            </MealPlanProvider>
          </PantryProvider>
        </ShoppingListProvider>
      </ChatProvider>
    </AuthProvider>
  );
}

export default App;