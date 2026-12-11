import Ingredient from '../models/Ingredient.js';
import Recipe from '../models/Recipe.js';

// @desc    Get all ingredients that have at least one recipe
// @route   GET /api/ingredients
// @access  Public
export const getAvailableIngredients = async (req, res) => {
  try {
    // Get all approved recipes
    const recipes = await Recipe.find({ status: 'approved' })
      .populate('ingredients.ingredient');
    
    // Extract all ingredients used in recipes
    const ingredientMap = new Map();
    
    recipes.forEach(recipe => {
      recipe.ingredients.forEach(ing => {
        if (ing.ingredient && !ingredientMap.has(ing.ingredient._id.toString())) {
          ingredientMap.set(ing.ingredient._id.toString(), ing.ingredient);
        }
      });
    });
    
    const ingredients = Array.from(ingredientMap.values());
    
    res.json(ingredients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all ingredients (admin only)
// @route   GET /api/ingredients/all
// @access  Private/Admin
export const getAllIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.find().sort('name');
    res.json(ingredients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create new ingredient (admin only)
// @route   POST /api/ingredients
// @access  Private/Admin
export const createIngredient = async (req, res) => {
  try {
    const { name, isStaple, category } = req.body;
    
    const ingredientExists = await Ingredient.findOne({ name: name.toLowerCase() });
    if (ingredientExists) {
      return res.status(400).json({ message: 'Ingredient already exists' });
    }
    
    const ingredient = await Ingredient.create({
      name: name.toLowerCase(),
      isStaple: isStaple || false,
      category: category || 'other',
    });
    
    res.status(201).json(ingredient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update ingredient (admin only)
// @route   PUT /api/ingredients/:id
// @access  Private/Admin
export const updateIngredient = async (req, res) => {
  try {
    const ingredient = await Ingredient.findById(req.params.id);
    
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }
    
    const updatedIngredient = await Ingredient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json(updatedIngredient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete ingredient (admin only)
// @route   DELETE /api/ingredients/:id
// @access  Private/Admin
export const deleteIngredient = async (req, res) => {
  try {
    const ingredient = await Ingredient.findById(req.params.id);
    
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }
    
    // Check if ingredient is used in any recipe
    const recipesUsingIngredient = await Recipe.findOne({
      'ingredients.ingredient': req.params.id,
    });
    
    if (recipesUsingIngredient) {
      return res.status(400).json({
        message: 'Cannot delete ingredient that is used in recipes',
      });
    }
    
    await ingredient.deleteOne();
    res.json({ message: 'Ingredient removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export const searchIngredients = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const ingredients = await Ingredient.find({
      name: { $regex: q, $options: 'i' }
    }).limit(10);
    
    res.json(ingredients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};