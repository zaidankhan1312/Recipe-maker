import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add an ingredient name'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    isStaple: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      enum: ['vegetable', 'fruit', 'meat', 'dairy', 'grain', 'spice', 'other'],
      default: 'other',
    },
  },
  {
    timestamps: true,
  }
);

const Ingredient = mongoose.model('Ingredient', ingredientSchema);
export default Ingredient;