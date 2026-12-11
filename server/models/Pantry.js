import mongoose from 'mongoose';

const pantryItemSchema = new mongoose.Schema({
  ingredient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ingredient',
    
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
  expiryDate: {
    type: Date,
    default: null,
  },
  lowStockThreshold: {
    type: Number,
    default: 1,
  },
  notes: {
    type: String,
    default: '',
  },
});

const pantrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [pantryItemSchema],
    totalItems: {
      type: Number,
      default: 0,
    },
    lowStockItems: {
      type: Number,
      default: 0,
    },
    expiringItems: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Update counts before saving
pantrySchema.pre('save', function(next) {
  this.totalItems = this.items.length;
  this.lowStockItems = this.items.filter(item => item.quantity <= item.lowStockThreshold).length;
  
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  this.expiringItems = this.items.filter(
    item => item.expiryDate && new Date(item.expiryDate) <= sevenDaysFromNow
  ).length;
  
  next();
});

const Pantry = mongoose.model('Pantry', pantrySchema);
export default Pantry;