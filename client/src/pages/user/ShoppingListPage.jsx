import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useShoppingList } from '../../context/ShoppingListContext';
import { usePantry } from '../../context/PantryContext';
import toast from 'react-hot-toast';
import { 
  FaShoppingCart, 
  FaTrash, 
  FaCheckCircle, 
  FaCircle, 
  FaPlus,
  FaTimes,
  FaEdit,
  FaSave,
  FaChevronDown,
  FaChevronUp,
  FaFire,
  FaClipboardList,
  FaBoxes,
  FaTruck
} from 'react-icons/fa';

const ShoppingListPage = () => {
  const {
    summary,
    loading,
    totalItems,
    completedItems,
    toggleItemChecked,
    deleteItem,
    clearCheckedItems,
    clearAllItems,
    addCustomItem,
    updateItem,
    moveCheckedToPantry,
  } = useShoppingList();

  const { fetchPantry, fetchSummary: fetchPantrySummary } = usePantry();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [movingToPantry, setMovingToPantry] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: 1,
    unit: '',
    category: 'other',
  });
  const [editForm, setEditForm] = useState({
    quantity: '',
    unit: '',
  });

  const categoryNames = {
    vegetable: '🥕 Vegetables',
    fruit: '🍎 Fruits',
    meat: '🥩 Meat',
    dairy: '🥛 Dairy',
    grain: '🌾 Grains',
    spice: '🌿 Spices',
    other: '📦 Other',
  };

  const categoryIcons = {
    vegetable: '🥕',
    fruit: '🍎',
    meat: '🥩',
    dairy: '🥛',
    grain: '🌾',
    spice: '🌿',
    other: '📦',
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleAddCustomItem = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) {
      toast.error('Please enter an item name');
      return;
    }
    
    const success = await addCustomItem(newItem);
    if (success) {
      setShowAddForm(false);
      setNewItem({ name: '', quantity: 1, unit: '', category: 'other' });
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item._id);
    setEditForm({
      quantity: item.quantity,
      unit: item.unit,
    });
  };

  const handleSaveEdit = async (itemId) => {
    const success = await updateItem(itemId, editForm);
    if (success) {
      setEditingItem(null);
      setEditForm({ quantity: '', unit: '' });
    }
  };

  const handleMoveToPantry = async () => {
    setMovingToPantry(true);
    const success = await moveCheckedToPantry();
    if (success) {
      await fetchPantry();
      await fetchPantrySummary();
    }
    setMovingToPantry(false);
  };

  const hasCheckedItems = Object.values(summary).some(category => 
    category.items?.some(item => item.isChecked)
  );

  const progressPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg mb-4"
          >
            <FaShoppingCart className="text-white text-2xl" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Shopping List</h1>
          <p className="text-gray-500">Manage your grocery list from selected recipes</p>
        </div>

        {/* Progress Bar */}
        {totalItems > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <FaClipboardList className="text-emerald-500" />
                <span className="text-sm text-gray-600">Progress</span>
              </div>
              <span className="text-sm font-semibold text-gray-700">
                {completedItems} / {totalItems} items
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition shadow-md text-sm"
          >
            <FaPlus /> Add Custom Item
          </button>
          
          {hasCheckedItems && (
            <button
              onClick={handleMoveToPantry}
              disabled={movingToPantry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md text-sm disabled:opacity-50"
            >
              <FaTruck />
              {movingToPantry ? 'Moving...' : 'Move to Pantry'}
            </button>
          )}
          
          {completedItems > 0 && (
            <button
              onClick={clearCheckedItems}
              className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition shadow-md text-sm"
            >
              <FaTrash /> Clear Checked
            </button>
          )}
          
          {totalItems > 0 && (
            <button
              onClick={clearAllItems}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-md text-sm"
            >
              <FaTrash /> Clear All
            </button>
          )}
        </div>

        {/* Add Custom Item Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 mb-6 overflow-hidden"
            >
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800">Add Custom Item</h3>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes />
                  </button>
                </div>
                <form onSubmit={handleAddCustomItem} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
                    <input
                      type="text"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="e.g., Organic Milk"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem({ ...newItem, quantity: parseFloat(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <input
                        type="text"
                        value={newItem.unit}
                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="kg, piece, cup"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="vegetable">Vegetable</option>
                      <option value="fruit">Fruit</option>
                      <option value="meat">Meat</option>
                      <option value="dairy">Dairy</option>
                      <option value="grain">Grain</option>
                      <option value="spice">Spice</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition"
                  >
                    Add to List
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shopping List by Category */}
        {Object.keys(summary).length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaShoppingCart className="text-gray-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Your shopping list is empty</h3>
            <p className="text-gray-500 mb-4">Add items from recipes or create custom items</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Add your first item <FaPlus />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(summary).map(([category, data]) => (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden"
              >
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full px-5 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{categoryIcons[category]}</span>
                    <h3 className="font-semibold text-gray-800">{categoryNames[category]}</h3>
                    <span className="text-xs text-gray-500">
                      ({data.completedCount}/{data.totalCount})
                    </span>
                  </div>
                  {expandedCategories[category] ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                
                <AnimatePresence>
                  {expandedCategories[category] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="divide-y divide-gray-100"
                    >
                      {data.items.map((item) => (
                        <div key={item._id} className="p-4 hover:bg-gray-50 transition">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => toggleItemChecked(item._id)}
                              className="flex-shrink-0"
                            >
                              {item.isChecked ? (
                                <FaCheckCircle className="text-emerald-500 text-xl" />
                              ) : (
                                <FaCircle className="text-gray-300 text-xl hover:text-gray-400" />
                              )}
                            </button>
                            
                            <div className="flex-1">
                              {editingItem === item._id ? (
                                <div className="flex gap-2">
                                  <input
                                    type="number"
                                    value={editForm.quantity}
                                    onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                                    className="w-20 px-2 py-1 border rounded-lg text-sm"
                                    step="0.5"
                                  />
                                  <input
                                    type="text"
                                    value={editForm.unit}
                                    onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                                    className="w-24 px-2 py-1 border rounded-lg text-sm"
                                    placeholder="unit"
                                  />
                                  <button
                                    onClick={() => handleSaveEdit(item._id)}
                                    className="text-emerald-600 hover:text-emerald-700"
                                  >
                                    <FaSave />
                                  </button>
                                  <button
                                    onClick={() => setEditingItem(null)}
                                    className="text-gray-500 hover:text-gray-700"
                                  >
                                    <FaTimes />
                                  </button>
                                </div>
                              ) : (
                                <div>
                                  <p className={`font-medium text-gray-800 ${item.isChecked ? 'line-through text-gray-400' : ''}`}>
                                    {item.name}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {item.quantity} {item.unit}
                                    {item.recipeName && (
                                      <span className="text-xs text-gray-400 ml-2">
                                        (from {item.recipeName})
                                      </span>
                                    )}
                                  </p>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex gap-1">
                              {!editingItem && (
                                <button
                                  onClick={() => handleEditItem(item)}
                                  className="p-2 text-gray-400 hover:text-emerald-600 transition"
                                >
                                  <FaEdit className="text-sm" />
                                </button>
                              )}
                              <button
                                onClick={() => deleteItem(item._id)}
                                className="p-2 text-gray-400 hover:text-red-600 transition"
                              >
                                <FaTrash className="text-sm" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Stats Footer */}
        {totalItems > 0 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaBoxes className="text-emerald-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Items</p>
                  <p className="text-2xl font-bold text-gray-800">{totalItems}</p>
                </div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <FaFire className="text-emerald-600" />
                <div>
                  <p className="text-sm text-gray-600">Progress</p>
                  <p className="text-2xl font-bold text-gray-800">{Math.round(progressPercentage)}%</p>
                </div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-600" />
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-800">{completedItems}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingListPage;