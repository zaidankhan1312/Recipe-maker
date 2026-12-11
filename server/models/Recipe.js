import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a recipe name'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    instructions: {
      type: String,
      required: [true, 'Please add instructions'],
    },
    prepTime: {
      type: Number,
      required: [true, 'Please add prep time in minutes'],
    },
    cookTime: {
      type: Number,
      required: [true, 'Please add cook time in minutes'],
    },
    servings: {
      type: Number,
      required: [true, 'Please add number of servings'],
    },
    ingredients: [
      {
        ingredient: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Ingredient',
          required: true,
        },
        quantity: {
          type: String,
          required: true,
        },
        unit: {
          type: String,
          default: '',
        },
      },
    ],
    image: {
      type: String,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Recipe = mongoose.model('Recipe', recipeSchema);
export default Recipe;