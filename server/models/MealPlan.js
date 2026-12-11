import mongoose from 'mongoose';

const mealSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true,
  },
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true,
  },
  notes: {
    type: String,
    default: '',
  },
  servings: {
    type: Number,
    default: 1,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
});

const mealPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please add a meal plan name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    meals: [mealSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    totalMeals: {
      type: Number,
      default: 0,
    },
    completedMeals: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Update counts before saving
mealPlanSchema.pre('save', function(next) {
  this.totalMeals = this.meals.length;
  this.completedMeals = this.meals.filter(meal => meal.isCompleted).length;
  next();
});

const MealPlan = mongoose.model('MealPlan', mealPlanSchema);
export default MealPlan;