import mongoose from 'mongoose';

const shoppingListItemSchema = new mongoose.Schema({
  ingredient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ingredient',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    default: 1,
  },
  unit: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    enum: ['vegetable', 'fruit', 'meat', 'dairy', 'grain', 'spice', 'other'],
    default: 'other',
  },
  isChecked: {
    type: Boolean,
    default: false,
  },
  recipeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
  },
  recipeName: {
    type: String,
    default: '',
  },
});

const shoppingListSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [shoppingListItemSchema],
    name: {
      type: String,
      default: 'My Shopping List',
    },
    totalItems: {
      type: Number,
      default: 0,
    },
    completedItems: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Update counts before saving
shoppingListSchema.pre('save', function(next) {
  this.totalItems = this.items.length;
  this.completedItems = this.items.filter(item => item.isChecked).length;
  next();
});

const ShoppingList = mongoose.model('ShoppingList', shoppingListSchema);
export default ShoppingList;