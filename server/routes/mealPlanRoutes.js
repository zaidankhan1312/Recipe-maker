import express from 'express';
import {
  getMealPlans,
  getMealPlanById,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  addMealToPlan,
  updateMealInPlan,
  removeMealFromPlan,
  generateShoppingList,
  copyMealPlan,
  getMealPlanSummary,
} from '../controllers/mealPlanController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkUserStatus } from '../middleware/checkUserStatus.js';

const router = express.Router();

// All meal plan routes require authentication
router.use(protect);
router.use(checkUserStatus);

// Summary route (must be before /:id)
router.get('/summary', getMealPlanSummary);

// Main routes
router.get('/', getMealPlans);
router.post('/', createMealPlan);
router.get('/:id', getMealPlanById);
router.put('/:id', updateMealPlan);
router.delete('/:id', deleteMealPlan);

// Meal management
router.post('/:id/meals', addMealToPlan);
router.put('/:id/meals/:mealId', updateMealInPlan);
router.delete('/:id/meals/:mealId', removeMealFromPlan);

// Shopping list generation
router.post('/:id/shopping-list', generateShoppingList);

// Copy meal plan
router.post('/:id/copy', copyMealPlan);

export default router;