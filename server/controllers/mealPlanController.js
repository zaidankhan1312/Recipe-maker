import MealPlan from '../models/MealPlan.js';
import Recipe from '../models/Recipe.js';
import ShoppingList from '../models/ShoppingList.js';

// @desc    Get all meal plans for user
// @route   GET /api/meal-plans
// @access  Private
export const getMealPlans = async (req, res) => {
  try {
    const mealPlans = await MealPlan.find({ user: req.user._id })
      .populate('meals.recipe', 'name image prepTime cookTime servings')
      .sort('-createdAt');
    
    res.json({
      success: true,
      mealPlans,
    });
  } catch (error) {
    console.error('Get meal plans error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single meal plan by ID
// @route   GET /api/meal-plans/:id
// @access  Private
export const getMealPlanById = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('meals.recipe', 'name image description prepTime cookTime servings ingredients');

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    res.json({
      success: true,
      mealPlan,
    });
  } catch (error) {
    console.error('Get meal plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create new meal plan
// @route   POST /api/meal-plans
// @access  Private
export const createMealPlan = async (req, res) => {
  try {
    const { name, description, startDate, endDate, meals } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ message: 'Name, start date, and end date are required' });
    }

    const mealPlan = await MealPlan.create({
      user: req.user._id,
      name,
      description: description || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      meals: meals || [],
    });

    res.status(201).json({
      success: true,
      message: 'Meal plan created successfully',
      mealPlan,
    });
  } catch (error) {
    console.error('Create meal plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update meal plan
// @route   PUT /api/meal-plans/:id
// @access  Private
export const updateMealPlan = async (req, res) => {
  try {
    const { name, description, startDate, endDate, isActive, isPublic } = req.body;

    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    if (name) mealPlan.name = name;
    if (description !== undefined) mealPlan.description = description;
    if (startDate) mealPlan.startDate = new Date(startDate);
    if (endDate) mealPlan.endDate = new Date(endDate);
    if (isActive !== undefined) mealPlan.isActive = isActive;
    if (isPublic !== undefined) mealPlan.isPublic = isPublic;

    await mealPlan.save();

    res.json({
      success: true,
      message: 'Meal plan updated successfully',
      mealPlan,
    });
  } catch (error) {
    console.error('Update meal plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete meal plan
// @route   DELETE /api/meal-plans/:id
// @access  Private
export const deleteMealPlan = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    res.json({
      success: true,
      message: 'Meal plan deleted successfully',
    });
  } catch (error) {
    console.error('Delete meal plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add meal to meal plan
// @route   POST /api/meal-plans/:id/meals
// @access  Private
export const addMealToPlan = async (req, res) => {
  try {
    const { date, mealType, recipeId, notes, servings } = req.body;

    if (!date || !mealType || !recipeId) {
      return res.status(400).json({ message: 'Date, meal type, and recipe are required' });
    }

    // Check if recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    // Check if meal already exists for this date and meal type
    const existingMeal = mealPlan.meals.find(
      m => new Date(m.date).toDateString() === new Date(date).toDateString() && m.mealType === mealType
    );

    if (existingMeal) {
      return res.status(400).json({
        message: `A meal already exists for ${mealType} on this date`,
      });
    }

    mealPlan.meals.push({
      date: new Date(date),
      mealType,
      recipe: recipeId,
      notes: notes || '',
      servings: servings || 1,
      isCompleted: false,
    });

    await mealPlan.save();

    // Populate recipe details
    await mealPlan.populate('meals.recipe', 'name image prepTime cookTime servings');

    res.status(201).json({
      success: true,
      message: 'Meal added to plan',
      mealPlan,
    });
  } catch (error) {
    console.error('Add meal to plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update meal in meal plan
// @route   PUT /api/meal-plans/:id/meals/:mealId
// @access  Private
export const updateMealInPlan = async (req, res) => {
  try {
    const { date, mealType, recipeId, notes, servings, isCompleted } = req.body;

    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    const meal = mealPlan.meals.id(req.params.mealId);
    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    if (date) meal.date = new Date(date);
    if (mealType) meal.mealType = mealType;
    if (recipeId) meal.recipe = recipeId;
    if (notes !== undefined) meal.notes = notes;
    if (servings) meal.servings = servings;
    if (isCompleted !== undefined) meal.isCompleted = isCompleted;

    await mealPlan.save();
    await mealPlan.populate('meals.recipe', 'name image prepTime cookTime servings');

    res.json({
      success: true,
      message: 'Meal updated successfully',
      mealPlan,
    });
  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Remove meal from meal plan
// @route   DELETE /api/meal-plans/:id/meals/:mealId
// @access  Private
export const removeMealFromPlan = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    mealPlan.meals = mealPlan.meals.filter(m => m._id.toString() !== req.params.mealId);
    await mealPlan.save();

    res.json({
      success: true,
      message: 'Meal removed from plan',
      mealPlan,
    });
  } catch (error) {
    console.error('Remove meal error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Generate shopping list from meal plan
// @route   POST /api/meal-plans/:id/shopping-list
// @access  Private
export const generateShoppingList = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('meals.recipe');

    if (!mealPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    // Collect all ingredients from all meals
    const allIngredients = [];
    for (const meal of mealPlan.meals) {
      if (meal.recipe && meal.recipe.ingredients) {
        for (const ing of meal.recipe.ingredients) {
          allIngredients.push({
            ingredient: ing.ingredient,
            name: ing.ingredient?.name || ing.name,
            quantity: ing.quantity || 1,
            unit: ing.unit || '',
            category: ing.ingredient?.category || 'other',
            recipeId: meal.recipe._id,
            recipeName: meal.recipe.name,
          });
        }
      }
    }

    // Consolidate ingredients
    const consolidatedMap = new Map();
    for (const item of allIngredients) {
      const key = `${item.ingredient}_${item.unit}`;
      if (consolidatedMap.has(key)) {
        const existing = consolidatedMap.get(key);
        existing.quantity += item.quantity;
        if (!existing.sources.includes(item.recipeName)) {
          existing.sources.push(item.recipeName);
        }
      } else {
        consolidatedMap.set(key, {
          ...item,
          quantity: item.quantity || 1,
          sources: [item.recipeName],
        });
      }
    }

    const shoppingItems = Array.from(consolidatedMap.values());

    // Add to user's shopping list
    let shoppingList = await ShoppingList.findOne({ user: req.user._id });
    if (!shoppingList) {
      shoppingList = await ShoppingList.create({
        user: req.user._id,
        items: [],
      });
    }

    // Add items to shopping list
    for (const item of shoppingItems) {
      const existingItem = shoppingList.items.find(
        i => i.ingredient && i.ingredient.toString() === item.ingredient?.toString()
      );

      if (existingItem) {
        existingItem.quantity += item.quantity;
      } else {
        shoppingList.items.push({
          ingredient: item.ingredient || null,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category || 'other',
          isChecked: false,
          recipeId: item.recipeId,
          recipeName: item.recipeName,
        });
      }
    }

    await shoppingList.save();

    res.json({
      success: true,
      message: `Added ${shoppingItems.length} items to shopping list`,
      shoppingList,
      items: shoppingItems,
    });
  } catch (error) {
    console.error('Generate shopping list error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Copy/duplicate meal plan
// @route   POST /api/meal-plans/:id/copy
// @access  Private
export const copyMealPlan = async (req, res) => {
  try {
    const { name } = req.body;

    const originalPlan = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!originalPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    // Calculate new dates (shift by 7 days)
    const startDate = new Date(originalPlan.startDate);
    startDate.setDate(startDate.getDate() + 7);
    const endDate = new Date(originalPlan.endDate);
    endDate.setDate(endDate.getDate() + 7);

    const newPlan = await MealPlan.create({
      user: req.user._id,
      name: name || `${originalPlan.name} (Copy)`,
      description: originalPlan.description,
      startDate: startDate,
      endDate: endDate,
      meals: originalPlan.meals.map(meal => ({
        date: new Date(new Date(meal.date).setDate(new Date(meal.date).getDate() + 7)),
        mealType: meal.mealType,
        recipe: meal.recipe,
        notes: meal.notes,
        servings: meal.servings,
        isCompleted: false,
      })),
      isActive: true,
      isPublic: false,
    });

    res.status(201).json({
      success: true,
      message: 'Meal plan copied successfully',
      mealPlan: newPlan,
    });
  } catch (error) {
    console.error('Copy meal plan error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get meal plan summary (for dashboard)
// @route   GET /api/meal-plans/summary
// @access  Private
export const getMealPlanSummary = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's meals
    const todayMeals = await MealPlan.find({
      user: req.user._id,
      'meals.date': { $gte: today, $lt: tomorrow },
      isActive: true,
    }).populate('meals.recipe', 'name image');

    // Get upcoming meals (next 7 days)
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const upcomingMeals = await MealPlan.find({
      user: req.user._id,
      'meals.date': { $gte: tomorrow, $lt: nextWeek },
      isActive: true,
    }).populate('meals.recipe', 'name image');

    // Count total meal plans
    const totalPlans = await MealPlan.countDocuments({ user: req.user._id });

    // Count active plans
    const activePlans = await MealPlan.countDocuments({
      user: req.user._id,
      isActive: true,
    });

    res.json({
      success: true,
      summary: {
        totalPlans,
        activePlans,
        todayMeals: todayMeals.flatMap(plan => plan.meals.filter(m => 
          new Date(m.date).toDateString() === today.toDateString()
        )),
        upcomingMeals: upcomingMeals.flatMap(plan => plan.meals.filter(m => 
          new Date(m.date) >= tomorrow && new Date(m.date) < nextWeek
        )),
      },
    });
  } catch (error) {
    console.error('Get meal plan summary error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};