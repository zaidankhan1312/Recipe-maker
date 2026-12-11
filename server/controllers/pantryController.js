import Pantry from '../models/Pantry.js';
import Ingredient from '../models/Ingredient.js';
import ShoppingList from '../models/ShoppingList.js';

// Helper function to check if item is expiring soon
const isExpiringSoon = (expiryDate) => {
  if (!expiryDate) return false;
  const today = new Date();
  const expiry = new Date(expiryDate);
  const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
};

// @desc    Get user's pantry
// @route   GET /api/pantry
// @access  Private
export const getPantry = async (req, res) => {
  try {
    let pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      pantry = await Pantry.create({
        user: req.user._id,
        items: [],
      });
    }
    
    // Add expiring soon flag to items
    const itemsWithExpiryFlag = pantry.items.map(item => ({
      ...item.toObject(),
      isExpiringSoon: isExpiringSoon(item.expiryDate),
    }));
    
    res.json({
      success: true,
      pantry: {
        ...pantry.toObject(),
        items: itemsWithExpiryFlag,
      },
    });
  } catch (error) {
    console.error('Get pantry error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add item to pantry
// @route   POST /api/pantry/item
// @access  Private
export const addPantryItem = async (req, res) => {
  try {
    const { ingredientId, name, quantity, unit, category, expiryDate, lowStockThreshold, notes } = req.body;
    
    if (!ingredientId && !name) {
      return res.status(400).json({ message: 'Ingredient ID or name is required' });
    }
    
    let ingredient = null;
    let ingredientName = name;
    let ingredientCategory = category || 'other';
    
    // Try to find ingredient in database
    if (ingredientId) {
      ingredient = await Ingredient.findById(ingredientId);
      if (ingredient) {
        ingredientName = ingredient.name;
        ingredientCategory = ingredient.category;
      }
    } else if (name) {
      // Check if ingredient exists in database
      ingredient = await Ingredient.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') } 
      });
      if (ingredient) {
        ingredientName = ingredient.name;
        ingredientCategory = ingredient.category;
      }
    }
    
    let pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      pantry = await Pantry.create({
        user: req.user._id,
        items: [],
      });
    }
    
    // Check if item already exists in pantry by name (not just ingredient ID)
    const existingItemIndex = pantry.items.findIndex(
      item => item.name.toLowerCase() === ingredientName.toLowerCase()
    );
    
    if (existingItemIndex !== -1) {
      // Update existing item
      pantry.items[existingItemIndex].quantity += quantity || 1;
      if (expiryDate) pantry.items[existingItemIndex].expiryDate = expiryDate;
      if (lowStockThreshold) pantry.items[existingItemIndex].lowStockThreshold = lowStockThreshold;
      if (notes) pantry.items[existingItemIndex].notes = notes;
      if (category) pantry.items[existingItemIndex].category = category;
      if (unit) pantry.items[existingItemIndex].unit = unit;
    } else {
      // Add new item - ingredient can be null (not in database)
      const newItem = {
        ingredient: ingredient?._id || null,
        name: ingredientName.toLowerCase(),
        quantity: quantity || 1,
        unit: unit || '',
        category: ingredientCategory,
        expiryDate: expiryDate || null,
        lowStockThreshold: lowStockThreshold || 1,
        notes: notes || '',
      };
      pantry.items.push(newItem);
    }
    
    await pantry.save();
    
    res.json({
      success: true,
      message: 'Item added to pantry',
      pantry,
    });
  } catch (error) {
    console.error('Add pantry item error:', error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Update pantry item
// @route   PUT /api/pantry/item/:itemId
// @access  Private
export const updatePantryItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity, unit, expiryDate, lowStockThreshold, notes } = req.body;
    
    const pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.status(404).json({ message: 'Pantry not found' });
    }
    
    const item = pantry.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    if (quantity !== undefined) item.quantity = quantity;
    if (unit !== undefined) item.unit = unit;
    if (expiryDate !== undefined) item.expiryDate = expiryDate;
    if (lowStockThreshold !== undefined) item.lowStockThreshold = lowStockThreshold;
    if (notes !== undefined) item.notes = notes;
    
    await pantry.save();
    
    res.json({
      success: true,
      message: 'Pantry item updated',
      pantry,
    });
  } catch (error) {
    console.error('Update pantry item error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete pantry item
// @route   DELETE /api/pantry/item/:itemId
// @access  Private
export const deletePantryItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.status(404).json({ message: 'Pantry not found' });
    }
    
    pantry.items = pantry.items.filter(item => item._id.toString() !== itemId);
    await pantry.save();
    
    res.json({
      success: true,
      message: 'Item removed from pantry',
      pantry,
    });
  } catch (error) {
    console.error('Delete pantry item error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update item quantity (add/subtract)
// @route   PATCH /api/pantry/item/:itemId/quantity
// @access  Private
export const updateQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { change } = req.body; // positive to add, negative to subtract
    
    const pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.status(404).json({ message: 'Pantry not found' });
    }
    
    const item = pantry.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    const newQuantity = item.quantity + change;
    if (newQuantity < 0) {
      return res.status(400).json({ message: 'Quantity cannot be negative' });
    }
    
    item.quantity = newQuantity;
    
    // If quantity is 0, optionally remove the item
    if (newQuantity === 0) {
      pantry.items = pantry.items.filter(i => i._id.toString() !== itemId);
    }
    
    await pantry.save();
    
    res.json({
      success: true,
      message: newQuantity === 0 ? 'Item removed from pantry' : 'Quantity updated',
      pantry,
    });
  } catch (error) {
    console.error('Update quantity error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Move items from shopping list to pantry
// @route   POST /api/pantry/move-from-shopping-list
// @access  Private
export const moveFromShoppingListToPantry = async (req, res) => {
  try {
    const { itemIds } = req.body; // Array of shopping list item IDs
    
    if (!itemIds || itemIds.length === 0) {
      return res.status(400).json({ message: 'Please provide item IDs' });
    }
    
    const shoppingList = await ShoppingList.findOne({ user: req.user._id });
    if (!shoppingList) {
      return res.status(404).json({ message: 'Shopping list not found' });
    }
    
    let pantry = await Pantry.findOne({ user: req.user._id });
    if (!pantry) {
      pantry = await Pantry.create({
        user: req.user._id,
        items: [],
      });
    }
    
    const movedItems = [];
    
    for (const itemId of itemIds) {
      const shoppingItem = shoppingList.items.id(itemId);
      if (shoppingItem && shoppingItem.isChecked) {
        // Add to pantry
        const existingPantryIndex = pantry.items.findIndex(
          item => item.ingredient && item.ingredient.toString() === shoppingItem.ingredient?.toString()
        );
        
        if (existingPantryIndex !== -1) {
          pantry.items[existingPantryIndex].quantity += shoppingItem.quantity;
        } else {
          pantry.items.push({
            ingredient: shoppingItem.ingredient,
            name: shoppingItem.name,
            quantity: shoppingItem.quantity,
            unit: shoppingItem.unit,
            category: shoppingItem.category,
          });
        }
        
        movedItems.push(shoppingItem._id);
      }
    }
    
    // Remove moved items from shopping list
    shoppingList.items = shoppingList.items.filter(
      item => !movedItems.includes(item._id)
    );
    
    await shoppingList.save();
    await pantry.save();
    
    res.json({
      success: true,
      message: `${movedItems.length} items moved to pantry`,
      pantry,
      shoppingList,
    });
  } catch (error) {
    console.error('Move to pantry error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get pantry summary (expiring soon, low stock)
// @route   GET /api/pantry/summary
// @access  Private
export const getPantrySummary = async (req, res) => {
  try {
    let pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.json({
        success: true,
        totalItems: 0,
        lowStockItems: [],
        expiringSoonItems: [],
        lowStockCount: 0,
        expiringCount: 0,
      });
    }
    
    const lowStockItems = pantry.items.filter(
      item => item.quantity <= item.lowStockThreshold
    );
    
    const expiringSoonItems = pantry.items.filter(
      item => isExpiringSoon(item.expiryDate)
    );
    
    res.json({
      success: true,
      totalItems: pantry.totalItems,
      lowStockItems: lowStockItems.map(item => ({
        ...item.toObject(),
        isExpiringSoon: isExpiringSoon(item.expiryDate),
      })),
      expiringSoonItems: expiringSoonItems.map(item => ({
        ...item.toObject(),
        isExpiringSoon: true,
      })),
      lowStockCount: lowStockItems.length,
      expiringCount: expiringSoonItems.length,
    });
  } catch (error) {
    console.error('Get pantry summary error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get expiring soon items
// @route   GET /api/pantry/expiring
// @access  Private
export const getExpiringItems = async (req, res) => {
  try {
    let pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.json({
        success: true,
        items: [],
      });
    }
    
    const expiringItems = pantry.items.filter(item => isExpiringSoon(item.expiryDate));
    
    res.json({
      success: true,
      items: expiringItems,
    });
  } catch (error) {
    console.error('Get expiring items error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get low stock items
// @route   GET /api/pantry/low-stock
// @access  Private
export const getLowStockItems = async (req, res) => {
  try {
    let pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.json({
        success: true,
        items: [],
      });
    }
    
    const lowStockItems = pantry.items.filter(
      item => item.quantity <= item.lowStockThreshold
    );
    
    res.json({
      success: true,
      items: lowStockItems,
    });
  } catch (error) {
    console.error('Get low stock items error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Clear all pantry items
// @route   DELETE /api/pantry/clear-all
// @access  Private
export const clearPantry = async (req, res) => {
  try {
    const pantry = await Pantry.findOne({ user: req.user._id });
    
    if (!pantry) {
      return res.status(404).json({ message: 'Pantry not found' });
    }
    
    pantry.items = [];
    await pantry.save();
    
    res.json({
      success: true,
      message: 'Pantry cleared',
      pantry,
    });
  } catch (error) {
    console.error('Clear pantry error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};