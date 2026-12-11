import ShoppingList from '../models/ShoppingList.js';
import Recipe from '../models/Recipe.js';
import Ingredient from '../models/Ingredient.js';
import Pantry from '../models/Pantry.js';

// Helper function to consolidate duplicate ingredients
const consolidateIngredients = (items) => {
  const consolidated = new Map();
  
  for (const item of items) {
    const key = `${item.ingredient}_${item.unit}`;
    if (consolidated.has(key)) {
      const existing = consolidated.get(key);
      existing.quantity += item.quantity;
      // Add recipe name to sources if not already there
      if (item.recipeName && !existing.sources.includes(item.recipeName)) {
        existing.sources.push(item.recipeName);
      }
    } else {
      consolidated.set(key, {
        ...item,
        sources: item.recipeName ? [item.recipeName] : [],
      });
    }
  }
  
  return Array.from(consolidated.values());
};

// @desc    Get user's shopping list
// @route   GET /api/shopping-list
// @access  Private
export const getShoppingList = async (req, res) => {
  try {
    let shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      // Create empty shopping list if doesn't exist
      shoppingList = await ShoppingList.create({
        user: req.user._id,
        items: [],
      });
    }
    
    res.json({
      success: true,
      shoppingList,
    });
  } catch (error) {
    console.error('Get shopping list error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add recipe items to shopping list
// @route   POST /api/shopping-list/add-recipe
// @access  Private
export const addRecipeToShoppingList = async (req, res) => {
  try {
    const { recipeId, consolidate = true } = req.body;
    
    const recipe = await Recipe.findById(recipeId)
      .populate('ingredients.ingredient', 'name category isStaple');
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    // Filter out staple ingredients
    const nonStapleIngredients = recipe.ingredients.filter(
      ing => ing.ingredient && !ing.ingredient.isStaple
    );
    
    const newItems = nonStapleIngredients.map(ing => ({
      ingredient: ing.ingredient._id,
      name: ing.ingredient.name,
      quantity: parseFloat(ing.quantity) || 1,
      unit: ing.unit || 'piece',
      category: ing.ingredient.category || 'other',
      isChecked: false,
      recipeId: recipe._id,
      recipeName: recipe.name,
    }));
    
    let shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      shoppingList = await ShoppingList.create({
        user: req.user._id,
        items: [],
      });
    }
    
    if (consolidate) {
      // Add new items to existing list
      const allItems = [...shoppingList.items, ...newItems];
      shoppingList.items = consolidateIngredients(allItems);
    } else {
      shoppingList.items.push(...newItems);
    }
    
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Recipe added to shopping list',
      shoppingList,
    });
  } catch (error) {
    console.error('Add recipe to shopping list error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add multiple recipes to shopping list
// @route   POST /api/shopping-list/add-recipes
// @access  Private
export const addRecipesToShoppingList = async (req, res) => {
  try {
    const { recipeIds, consolidate = true } = req.body;
    
    if (!recipeIds || recipeIds.length === 0) {
      return res.status(400).json({ message: 'Please provide at least one recipe ID' });
    }
    
    const recipes = await Recipe.find({ _id: { $in: recipeIds }, status: 'approved' })
      .populate('ingredients.ingredient', 'name category isStaple');
    
    let allNewItems = [];
    
    for (const recipe of recipes) {
      const nonStapleIngredients = recipe.ingredients.filter(
        ing => ing.ingredient && !ing.ingredient.isStaple
      );
      
      const recipeItems = nonStapleIngredients.map(ing => ({
        ingredient: ing.ingredient._id,
        name: ing.ingredient.name,
        quantity: parseFloat(ing.quantity) || 1,
        unit: ing.unit || 'piece',
        category: ing.ingredient.category || 'other',
        isChecked: false,
        recipeId: recipe._id,
        recipeName: recipe.name,
      }));
      
      allNewItems.push(...recipeItems);
    }
    
    let shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      shoppingList = await ShoppingList.create({
        user: req.user._id,
        items: [],
      });
    }
    
    if (consolidate) {
      const allItems = [...shoppingList.items, ...allNewItems];
      shoppingList.items = consolidateIngredients(allItems);
    } else {
      shoppingList.items.push(...allNewItems);
    }
    
    await shoppingList.save();
    
    res.json({
      success: true,
      message: `${recipes.length} recipes added to shopping list`,
      shoppingList,
    });
  } catch (error) {
    console.error('Add recipes to shopping list error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add custom item to shopping list
// @route   POST /api/shopping-list/item
// @access  Private
export const addCustomItem = async (req, res) => {
  try {
    const { name, quantity, unit, category } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Item name is required' });
    }
    
    let shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      shoppingList = await ShoppingList.create({
        user: req.user._id,
        items: [],
      });
    }
    
    // Check if ingredient exists in database
    let ingredient = await Ingredient.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (!ingredient) {
      // Create temporary ingredient
      ingredient = { _id: null, name: name.toLowerCase(), category: category || 'other' };
    }
    
    const newItem = {
      ingredient: ingredient._id,
      name: name.toLowerCase(),
      quantity: quantity || 1,
      unit: unit || '',
      category: category || 'other',
      isChecked: false,
    };
    
    shoppingList.items.push(newItem);
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Item added to shopping list',
      shoppingList,
    });
  } catch (error) {
    console.error('Add custom item error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update shopping list item
// @route   PUT /api/shopping-list/item/:itemId
// @access  Private
export const updateShoppingListItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity, unit, isChecked } = req.body;
    
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    const item = shoppingList.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    if (quantity !== undefined) item.quantity = quantity;
    if (unit !== undefined) item.unit = unit;
    if (isChecked !== undefined) item.isChecked = isChecked;
    
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Item updated',
      shoppingList,
    });
  } catch (error) {
    console.error('Update shopping list item error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Toggle item checked status
// @route   PATCH /api/shopping-list/item/:itemId/toggle
// @access  Private
export const toggleItemChecked = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    const item = shoppingList.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    item.isChecked = !item.isChecked;
    await shoppingList.save();
    
    res.json({
      success: true,
      message: item.isChecked ? 'Item checked' : 'Item unchecked',
      shoppingList,
    });
  } catch (error) {
    console.error('Toggle item checked error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete shopping list item
// @route   DELETE /api/shopping-list/item/:itemId
// @access  Private
export const deleteShoppingListItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    shoppingList.items = shoppingList.items.filter(
      item => item._id.toString() !== itemId
    );
    
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Item removed from shopping list',
      shoppingList,
    });
  } catch (error) {
    console.error('Delete shopping list item error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Clear all checked items
// @route   DELETE /api/shopping-list/clear-checked
// @access  Private
export const clearCheckedItems = async (req, res) => {
  try {
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    shoppingList.items = shoppingList.items.filter(item => !item.isChecked);
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Checked items removed',
      shoppingList,
    });
  } catch (error) {
    console.error('Clear checked items error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Clear entire shopping list
// @route   DELETE /api/shopping-list/clear-all
// @access  Private
export const clearAllItems = async (req, res) => {
  try {
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    shoppingList.items = [];
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Shopping list cleared',
      shoppingList,
    });
  } catch (error) {
    console.error('Clear all items error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update shopping list name
// @route   PUT /api/shopping-list/name
// @access  Private
export const updateShoppingListName = async (req, res) => {
  try {
    const { name } = req.body;
    
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    shoppingList.name = name;
    await shoppingList.save();
    
    res.json({
      success: true,
      message: 'Shopping list name updated',
      shoppingList,
    });
  } catch (error) {
    console.error('Update shopping list name error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get shopping list summary (by category)
// @route   GET /api/shopping-list/summary
// @access  Private
export const getShoppingListSummary = async (req, res) => {
  try {
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.json({
        success: true,
        summary: {},
        totalItems: 0,
        completedItems: 0,
      });
    }
    
    const summary = {};
    const categoryOrder = ['vegetable', 'fruit', 'meat', 'dairy', 'grain', 'spice', 'other'];
    
    for (const item of shoppingList.items) {
      const category = item.category;
      if (!summary[category]) {
        summary[category] = {
          items: [],
          totalCount: 0,
          completedCount: 0,
        };
      }
      summary[category].items.push(item);
      summary[category].totalCount++;
      if (item.isChecked) summary[category].completedCount++;
    }
    
    // Sort categories
    const sortedSummary = {};
    for (const category of categoryOrder) {
      if (summary[category]) {
        sortedSummary[category] = summary[category];
      }
    }
    
    res.json({
      success: true,
      summary: sortedSummary,
      totalItems: shoppingList.totalItems,
      completedItems: shoppingList.completedItems,
    });
  } catch (error) {
    console.error('Get shopping list summary error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};


// @desc    Move checked items to pantry
// @route   POST /api/shopping-list/move-to-pantry
// @access  Private
export const moveCheckedToPantry = async (req, res) => {
  try {
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    // Get all checked items
    const checkedItems = shoppingList.items.filter(item => item.isChecked === true);
    
    if (checkedItems.length === 0) {
      return res.status(400).json({ message: 'No checked items to move' });
    }
    
    // Get or create pantry
    let pantry = await Pantry.findOne({ user: req.user._id });
    if (!pantry) {
      const Pantry = await import('../models/Pantry.js').then(m => m.default);
      pantry = await Pantry.create({
        user: req.user._id,
        items: [],
      });
    }
    
    const movedItems = [];
    
    for (const shoppingItem of checkedItems) {
      // Check if item already exists in pantry
      const existingPantryIndex = pantry.items.findIndex(
        item => item.ingredient && item.ingredient.toString() === shoppingItem.ingredient?.toString()
      );
      
      if (existingPantryIndex !== -1) {
        // Update existing pantry item quantity
        pantry.items[existingPantryIndex].quantity += shoppingItem.quantity;
        movedItems.push(shoppingItem.name);
      } else {
        // Add new item to pantry
        pantry.items.push({
          ingredient: shoppingItem.ingredient,
          name: shoppingItem.name,
          quantity: shoppingItem.quantity,
          unit: shoppingItem.unit,
          category: shoppingItem.category,
          expiryDate: null,
          lowStockThreshold: 1,
          notes: `Added from shopping list on ${new Date().toLocaleDateString()}`,
        });
        movedItems.push(shoppingItem.name);
      }
    }
    
    // Remove checked items from shopping list
    shoppingList.items = shoppingList.items.filter(item => !item.isChecked);
    await shoppingList.save();
    await pantry.save();
    
    res.json({
      success: true,
      message: `${movedItems.length} item(s) moved to pantry: ${movedItems.join(', ')}`,
      shoppingList,
      pantry,
    });
  } catch (error) {
    console.error('Move checked to pantry error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};