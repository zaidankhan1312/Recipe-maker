import Recipe from '../models/Recipe.js';
import Ingredient from '../models/Ingredient.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import CookingHistory from '../models/CookingHistory.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { cloudinary } from '../config/cloudinary.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// Helper functions - MOVED TO THE TOP
const detectCategory = (name) => {
  const categories = {
    vegetable: ['tomato', 'potato', 'carrot', 'onion', 'garlic', 'broccoli', 'spinach', 'cucumber', 'lettuce'],
    fruit: ['apple', 'banana', 'orange', 'lemon', 'lime', 'strawberry', 'blueberry', 'mango'],
    meat: ['chicken', 'beef', 'pork', 'fish', 'shrimp', 'bacon', 'sausage', 'turkey', 'mutton', 'lamb', 'goat'],
    dairy: ['milk', 'cheese', 'butter', 'yogurt', 'cream', 'sour cream'],
    grain: ['rice', 'pasta', 'bread', 'flour', 'oats', 'quinoa', 'cereal'],
    spice: ['salt', 'pepper', 'cumin', 'paprika', 'cinnamon', 'oregano', 'basil', 'thyme']
  };
  
  for (const [category, items] of Object.entries(categories)) {
    if (items.some(item => name.toLowerCase().includes(item))) {
      return category;
    }
  }
  return 'other';
};

const isStapleIngredient = (name) => {
  const staples = ['salt', 'pepper', 'water', 'oil', 'garlic', 'onion', 'sugar', 'butter', 'flour', 'egg', 'eggs'];
  return staples.includes(name.toLowerCase());
};

// @desc    Get all approved recipes
// @route   GET /api/recipes
// @access  Public
export const getRecipes = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const recipes = await Recipe.find({ status: 'approved' })
      .populate('ingredients.ingredient', 'name isStaple')
      .populate('createdBy', 'name')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const total = await Recipe.countDocuments({ status: 'approved' });
    
    res.json({
      recipes,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single recipe
// @route   GET /api/recipes/:id
// @access  Public
export const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('ingredients.ingredient', 'name isStaple category')
      .populate('createdBy', 'name email');
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    const reviews = await Review.find({ recipe: recipe._id })
      .populate('user', 'name')
      .sort('-createdAt');
    
    res.json({
      recipe,
      reviews,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Find recipes by ingredients with multiple matching strategies
// @route   POST /api/recipes/find-by-ingredients
// @access  Public
export const findRecipesByIngredients = async (req, res) => {
  try {
    const { 
      ingredientIds, 
      matchMode = 'flexible',
      minMatchPercentage = 30
    } = req.body;
    
    if (!ingredientIds || ingredientIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one ingredient' });
    }
    
    // Get all staple ingredients to ignore
    const stapleIngredients = await Ingredient.find({ isStaple: true });
    const stapleIds = stapleIngredients.map(i => i._id.toString());
    
    // Filter out staple ingredients from user selection
    const nonStapleUserIngredients = ingredientIds.filter(
      id => !stapleIds.includes(id)
    );
    
    // Get all approved recipes with their ingredients
    const allRecipes = await Recipe.find({ status: 'approved' })
      .populate('ingredients.ingredient', 'name isStaple');
    
    // Calculate match for each recipe
    const recipesWithMatchInfo = [];
    
    for (const recipe of allRecipes) {
      // Get recipe's non-staple ingredients
      const recipeIngredients = recipe.ingredients
        .filter(ing => ing.ingredient && !ing.ingredient.isStaple)
        .map(ing => ing.ingredient._id.toString());
      
      // Find matching ingredients
      const matchedIngredients = recipeIngredients.filter(ingId =>
        nonStapleUserIngredients.includes(ingId)
      );
      
      const missingIngredients = recipeIngredients.filter(ingId =>
        !nonStapleUserIngredients.includes(ingId)
      );
      
      const matchCount = matchedIngredients.length;
      const totalRequired = recipeIngredients.length;
      const matchPercentage = totalRequired > 0 
        ? (matchCount / totalRequired) * 100 
        : 100;
      
      // Determine if recipe should be shown based on match mode
      let shouldShow = false;
      
      switch (matchMode) {
        case 'strict':
          shouldShow = missingIngredients.length === 0;
          break;
          
        case 'flexible':
          shouldShow = matchCount > 0 && missingIngredients.length <= 3;
          break;
          
        case 'partial':
          shouldShow = matchPercentage >= minMatchPercentage;
          break;
          
        case 'any':
          shouldShow = matchCount > 0;
          break;
          
        default:
          shouldShow = matchPercentage >= 30;
      }
      
      if (shouldShow) {
        // Convert recipe to object and add matchInfo
        const recipeObj = recipe.toObject();
        recipeObj.matchInfo = {
          matchedCount: matchedIngredients.length,
          totalCount: totalRequired,
          missingCount: missingIngredients.length,
          matchPercentage: Math.round(matchPercentage),
          matchedIngredientsList: matchedIngredients,
          missingIngredientsList: missingIngredients
        };
        recipesWithMatchInfo.push(recipeObj);
      }
    }
    
    // Sort by best match (highest percentage first)
    recipesWithMatchInfo.sort((a, b) => 
      b.matchInfo.matchPercentage - a.matchInfo.matchPercentage
    );
    
    if (recipesWithMatchInfo.length === 0) {
      return res.json({
        message: 'No recipes found. Try a different match mode or add more ingredients.',
        recipes: [],
        count: 0
      });
    }
    
    res.json({
      count: recipesWithMatchInfo.length,
      recipes: recipesWithMatchInfo,
      matchMode: matchMode,
      userIngredientsCount: nonStapleUserIngredients.length
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Advanced recipe search with multiple criteria
// @route   POST /api/recipes/advanced-search
// @access  Public
export const advancedRecipeSearch = async (req, res) => {
  try {
    const {
      ingredientIds,
      matchMode = 'flexible',
      minMatchPercentage = 30,
      maxMissingIngredients = 3,
      sortBy = 'matchPercentage',
      maxPrepTime,
      maxCookTime,
      searchQuery
    } = req.body;
    
    if (!ingredientIds || ingredientIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one ingredient' });
    }
    
    // Get staple ingredients
    const stapleIngredients = await Ingredient.find({ isStaple: true });
    const stapleIds = stapleIngredients.map(i => i._id.toString());
    
    const nonStapleUserIngredients = ingredientIds.filter(
      id => !stapleIds.includes(id)
    );
    
    let allRecipes = await Recipe.find({ status: 'approved' })
      .populate('ingredients.ingredient', 'name isStaple category')
      .populate('createdBy', 'name');
    
    // Apply search query filter
    if (searchQuery) {
      allRecipes = allRecipes.filter(recipe =>
        recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Calculate match info for each recipe
    const recipesWithInfo = [];
    
    for (const recipe of allRecipes) {
      const recipeIngredients = recipe.ingredients
        .filter(ing => ing.ingredient && !ing.ingredient.isStaple)
        .map(ing => ing.ingredient._id.toString());
      
      const matchedIngredients = recipeIngredients.filter(ingId =>
        nonStapleUserIngredients.includes(ingId)
      );
      
      const missingIngredients = recipeIngredients.filter(ingId =>
        !nonStapleUserIngredients.includes(ingId)
      );
      
      const matchPercentage = recipeIngredients.length > 0
        ? (matchedIngredients.length / recipeIngredients.length) * 100
        : 100;
      
      let shouldShow = false;
      
      switch (matchMode) {
        case 'flexible':
          shouldShow = matchedIngredients.length > 0 && 
                       missingIngredients.length <= maxMissingIngredients;
          break;
        case 'partial':
          shouldShow = matchPercentage >= minMatchPercentage;
          break;
        case 'any':
          shouldShow = matchedIngredients.length > 0;
          break;
        case 'strict':
          shouldShow = missingIngredients.length === 0;
          break;
        default:
          shouldShow = matchPercentage >= 30;
      }
      
      // Apply time filters
      if (maxPrepTime && recipe.prepTime > maxPrepTime) shouldShow = false;
      if (maxCookTime && recipe.cookTime > maxCookTime) shouldShow = false;
      
      if (shouldShow) {
        const recipeObj = recipe.toObject();
        recipeObj.matchInfo = {
          matchedCount: matchedIngredients.length,
          totalCount: recipeIngredients.length,
          missingCount: missingIngredients.length,
          matchPercentage: Math.round(matchPercentage),
          matchedIngredientsList: matchedIngredients,
          missingIngredientsList: missingIngredients
        };
        recipesWithInfo.push(recipeObj);
      }
    }
    
    // Sort results
    switch (sortBy) {
      case 'matchPercentage':
        recipesWithInfo.sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage);
        break;
      case 'rating':
        recipesWithInfo.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        break;
      case 'time':
        recipesWithInfo.sort((a, b) => (a.prepTime + a.cookTime) - (b.prepTime + b.cookTime));
        break;
      case 'name':
        recipesWithInfo.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        recipesWithInfo.sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage);
    }
    
    res.json({
      count: recipesWithInfo.length,
      recipes: recipesWithInfo,
      filters: {
        matchMode,
        minMatchPercentage,
        maxMissingIngredients
      }
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Get recipe suggestions based on user's ingredients
// @route   POST /api/recipes/suggestions
// @access  Public
export const getRecipeSuggestions = async (req, res) => {
  try {
    const { ingredientIds } = req.body;
    
    if (!ingredientIds || ingredientIds.length === 0) {
      return res.status(400).json({ message: 'Please provide ingredients' });
    }
    
    const stapleIngredients = await Ingredient.find({ isStaple: true });
    const stapleIds = stapleIngredients.map(i => i._id.toString());
    
    const nonStapleUserIngredients = ingredientIds.filter(
      id => !stapleIds.includes(id)
    );
    
    const allRecipes = await Recipe.find({ status: 'approved' })
      .populate('ingredients.ingredient', 'name');
    
    // Find missing ingredients that are common across recipes
    const missingIngredientsMap = new Map();
    
    for (const recipe of allRecipes) {
      const recipeIngredients = recipe.ingredients
        .filter(ing => ing.ingredient && !ing.ingredient.isStaple)
        .map(ing => ing.ingredient._id.toString());
      
      const missingForThisRecipe = recipeIngredients.filter(
        ingId => !nonStapleUserIngredients.includes(ingId)
      );
      
      for (const missingIngId of missingForThisRecipe) {
        const count = missingIngredientsMap.get(missingIngId) || 0;
        missingIngredientsMap.set(missingIngId, count + 1);
      }
    }
    
    // Get top 5 most common missing ingredients
    const suggestions = Array.from(missingIngredientsMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(async ([ingId, count]) => {
        const ingredient = await Ingredient.findById(ingId);
        return {
          name: ingredient?.name,
          recipeCount: count,
          _id: ingId
        };
      });
    
    const resolvedSuggestions = await Promise.all(suggestions);
    
    res.json({
      suggestions: resolvedSuggestions.filter(s => s.name),
      message: "Try adding these ingredients to unlock more recipes!"
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create new recipe (registered users)
// @route   POST /api/recipes
// @access  Private
export const createRecipe = async (req, res) => {
  try {
    const {
      name,
      description,
      instructions,
      prepTime,
      cookTime,
      servings,
      ingredients,
    } = req.body;
    
    const recipeExists = await Recipe.findOne({ name });
    if (recipeExists) {
      return res.status(400).json({ message: 'Recipe with this name already exists' });
    }
    
    const processedIngredients = [];
    const newIngredientsAdded = [];
    
    // Parse ingredients if it's a string from FormData
    let parsedIngredients = ingredients;
    if (typeof ingredients === 'string') {
      parsedIngredients = JSON.parse(ingredients);
    }
    
    for (let ing of parsedIngredients) {
      let ingredientDoc;
      
      if (mongoose.Types.ObjectId.isValid(ing.ingredient)) {
        ingredientDoc = await Ingredient.findById(ing.ingredient);
      } else {
        ingredientDoc = await Ingredient.findOne({ 
          name: { $regex: new RegExp(`^${ing.ingredient}$`, 'i') } 
        });
      }
      
      if (!ingredientDoc) {
        const ingredientName = typeof ing.ingredient === 'string' 
          ? ing.ingredient 
          : ing.name;
          
        ingredientDoc = await Ingredient.create({
          name: ingredientName.toLowerCase(),
          isStaple: isStapleIngredient(ingredientName),
          category: detectCategory(ingredientName),
          createdBy: req.user._id,
        });
        
        newIngredientsAdded.push(ingredientDoc.name);
      }
      
      processedIngredients.push({
        ingredient: ingredientDoc._id,
        quantity: ing.quantity || ing.amount,
        unit: ing.unit || '',
      });
    }
    
    let imageUrl = '';
    
    // Handle image upload to Cloudinary
    if (req.file && req.file.buffer) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, 'recipe-maker');
        imageUrl = result.secure_url;
      } catch (uploadError) {
        // Continue without image if upload fails
      }
    } else if (req.file && req.file.path) {
      imageUrl = req.file.path;
    }
    
    const recipe = await Recipe.create({
      name,
      description,
      instructions,
      prepTime: parseInt(prepTime),
      cookTime: parseInt(cookTime),
      servings: parseInt(servings),
      ingredients: processedIngredients,
      image: imageUrl,
      createdBy: req.user._id,
      status: 'pending',
    });
    
    res.status(201).json({
      message: newIngredientsAdded.length > 0 
        ? `Recipe submitted! New ingredients added: ${newIngredientsAdded.join(', ')}`
        : 'Recipe submitted for admin approval',
      recipe,
      newIngredients: newIngredientsAdded
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// Add new function for uploading recipe image
export const uploadRecipeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    
    const result = await uploadToCloudinary(req.file.buffer, 'recipe-maker');
    
    res.json({
      success: true,
      imageUrl: result.secure_url,
      message: 'Image uploaded successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Update recipe
// @route   PUT /api/recipes/:id
// @access  Private
export const updateRecipe = async (req, res) => {
  try {
    let recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    if (recipe.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this recipe' });
    }
    
    // Parse ingredients if it's a string from FormData
    let ingredients = req.body.ingredients;
    if (typeof ingredients === 'string') {
      ingredients = JSON.parse(ingredients);
    }
    
    // Process ingredients
    const processedIngredients = [];
    for (let ing of ingredients) {
      let ingredientDoc;
      
      if (mongoose.Types.ObjectId.isValid(ing.ingredient)) {
        ingredientDoc = await Ingredient.findById(ing.ingredient);
      }
      
      if (!ingredientDoc) {
        // If ingredient doesn't exist, try to find by name or create it
        const ingredientName = ing.name || ing.ingredient;
        ingredientDoc = await Ingredient.findOne({ 
          name: { $regex: new RegExp(`^${ingredientName}$`, 'i') } 
        });
        
        if (!ingredientDoc) {
          ingredientDoc = await Ingredient.create({
            name: ingredientName.toLowerCase(),
            isStaple: isStapleIngredient(ingredientName),
            category: detectCategory(ingredientName),
          });
        }
      }
      
      processedIngredients.push({
        ingredient: ingredientDoc._id,
        quantity: ing.quantity || ing.amount || '',
        unit: ing.unit || '',
      });
    }
    
    // Prepare update data
    const updateData = {
      name: req.body.name,
      description: req.body.description,
      instructions: req.body.instructions,
      prepTime: parseInt(req.body.prepTime),
      cookTime: parseInt(req.body.cookTime),
      servings: parseInt(req.body.servings),
      ingredients: processedIngredients,
    };
    
    // Handle image upload
    if (req.file && req.file.buffer) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, 'recipe-maker');
        updateData.image = result.secure_url;
      } catch (uploadError) {
        // Continue without image if upload fails
      }
    } else if (req.body.image && req.body.image !== '') {
      // Keep existing image
      updateData.image = req.body.image;
    }
    
    // If not admin, set status to pending
    if (req.user.role !== 'admin') {
      updateData.status = 'pending';
    }
    
    recipe = await Recipe.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    
    res.json(recipe);
  } catch (error) {
    console.error('Update recipe error:', error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Delete recipe
// @route   DELETE /api/recipes/:id
// @access  Private/Admin
export const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    await recipe.deleteOne();
    res.json({ message: 'Recipe removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add review to recipe
// @route   POST /api/recipes/:id/reviews
// @access  Private
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    // Check if user is trying to review their own recipe
    if (recipe.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot review your own recipe' });
    }
    
    const alreadyReviewed = await Review.findOne({
      recipe: req.params.id,
      user: req.user._id,
    });
    
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this recipe' });
    }
    
    const review = await Review.create({
      recipe: req.params.id,
      user: req.user._id,
      rating: Number(rating),
      comment,
    });
    
    const reviews = await Review.find({ recipe: req.params.id });
    const totalRating = reviews.reduce((sum, rev) => sum + rev.rating, 0);
    recipe.averageRating = totalRating / reviews.length;
    recipe.totalReviews = reviews.length;
    await recipe.save();
    
    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Save recipe to favorites
// @route   POST /api/recipes/:id/favorite
// @access  Private
export const saveToFavorites = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      recipe: req.params.id,
    });
    
    if (existingFavorite) {
      return res.status(400).json({ message: 'Recipe already in favorites' });
    }
    
    const favorite = await Favorite.create({
      user: req.user._id,
      recipe: req.params.id,
    });
    
    await User.findByIdAndUpdate(req.user._id, {
      $push: { favorites: favorite._id },
    });
    
    res.status(201).json(favorite);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Remove from favorites
// @route   DELETE /api/recipes/:id/favorite
// @access  Private
export const removeFromFavorites = async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      user: req.user._id,
      recipe: req.params.id,
    });
    
    if (favorite) {
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { favorites: favorite._id },
      });
    }
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add to cooking history
// @route   POST /api/recipes/:id/cook
// @access  Private
export const addToCookingHistory = async (req, res) => {
  try {
    const { notes } = req.body;
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    const cookingEntry = await CookingHistory.create({
      user: req.user._id,
      recipe: req.params.id,
      notes: notes || '',
    });
    
    await User.findByIdAndUpdate(req.user._id, {
      $push: { cookingHistory: cookingEntry._id },
    });
    
    res.status(201).json(cookingEntry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get user's favorites
// @route   GET /api/recipes/my/favorites
// @access  Private
export const getMyFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate('recipe')
      .sort('-createdAt');
    
    res.json(favorites);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get user's cooking history
// @route   GET /api/recipes/my/history
// @access  Private
export const getMyCookingHistory = async (req, res) => {
  try {
    const history = await CookingHistory.find({ user: req.user._id })
      .populate('recipe')
      .sort('-cookedDate');
    
    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get user's uploaded recipes
// @route   GET /api/recipes/my/recipes
// @access  Private
export const getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ createdBy: req.user._id })
      .populate('ingredients.ingredient', 'name')
      .select('name description instructions prepTime cookTime servings ingredients image status createdAt averageRating totalReviews')
      .sort('-createdAt');
    
    res.json(recipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};