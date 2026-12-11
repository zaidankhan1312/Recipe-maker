import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePantry } from '../../context/PantryContext';
import { useShoppingList } from '../../context/ShoppingListContext';
import toast from 'react-hot-toast';
import { 
  FaBoxes, 
  FaTrash, 
  FaPlus, 
  FaTimes,
  FaEdit,
  FaSave,
  FaChevronDown,
  FaChevronUp,
  FaFire,
  FaExclamationTriangle,
  FaClock,
  FaMinus,
  FaPlus as FaPlusIcon,
  FaShoppingCart,
  FaTruck
} from 'react-icons/fa';

const PantryPage = () => {
  const {
    pantry,
    summary,
    loading,
    addPantryItem,
    updatePantryItem,
    updateQuantity,
    deletePantryItem,
    clearPantry,
  } = usePantry();

  const { shoppingList, toggleItemChecked } = useShoppingList();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);
  const [newItem, setNewItem] = useState({
    ingredientId: '',
    name: '',
    quantity: 1,
    unit: '',
    category: 'other',
    expiryDate: '',
    lowStockThreshold: 1,
    notes: '',
  });
  const [editForm, setEditForm] = useState({
    quantity: '',
    unit: '',
    expiryDate: '',
    lowStockThreshold: '',
    notes: '',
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

  // Group pantry items by category
  const groupByCategory = () => {
    if (!pantry || !pantry.items) return {};
    
    const grouped = {};
    for (const item of pantry.items) {
      const category = item.category;
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    }
    return grouped;
  };

  const groupedItems = groupByCategory();

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) {
      toast.error('Please enter an item name');
      return;
    }
    
    const success = await addPantryItem(newItem);
    if (success) {
      setShowAddForm(false);
      setNewItem({
        ingredientId: '',
        name: '',
        quantity: 1,
        unit: '',
        category: 'other',
        expiryDate: '',
        lowStockThreshold: 1,
        notes: '',
      });
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item._id);
    setEditForm({
      quantity: item.quantity,
      unit: item.unit,
      expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
      lowStockThreshold: item.lowStockThreshold,
      notes: item.notes || '',
    });
  };

  const handleSaveEdit = async (itemId) => {
    const success = await updatePantryItem(itemId, editForm);
    if (success) {
      setEditingItem(null);
      setEditForm({ quantity: '', unit: '', expiryDate: '', lowStockThreshold: '', notes: '' });
    }
  };

  const handleQuantityChange = async (itemId, change) => {
    await updateQuantity(itemId, change);
  };

  const isExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  };

  const isLowStock = (item) => {
    return item.quantity <= item.lowStockThreshold;
  };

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg mb-4"
          >
            <FaBoxes className="text-white text-2xl" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">My Pantry</h1>
          <p className="text-gray-500">Track what you have at home</p>
        </div>

        {/* Alert Banners */}
        <div className="space-y-3 mb-6">
          {summary.lowStockCount > 0 && (
            <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-r-xl p-4">
              <div className="flex items-center gap-3">
                <FaExclamationTriangle className="text-yellow-500" />
                <div>
                  <p className="font-medium text-yellow-800">Low Stock Alert</p>
                  <p className="text-sm text-yellow-700">
                    You have {summary.lowStockCount} item{summary.lowStockCount !== 1 ? 's' : ''} running low.
                    Consider adding to your shopping list.
                  </p>
                </div>
              </div>
            </div>
          )}

          {summary.expiringCount > 0 && (
            <div className="bg-orange-50 border-l-4 border-orange-500 rounded-r-xl p-4">
              <div className="flex items-center gap-3">
                <FaClock className="text-orange-500" />
                <div>
                  <p className="font-medium text-orange-800">Expiring Soon</p>
                  <p className="text-sm text-orange-700">
                    {summary.expiringCount} item{summary.expiringCount !== 1 ? 's' : ''} will expire within 7 days.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition shadow-md text-sm"
          >
            <FaPlus /> Add Item
          </button>
          {pantry?.items?.length > 0 && (
            <button
              onClick={clearPantry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-md text-sm"
            >
              <FaTrash /> Clear All
            </button>
          )}
        </div>

        {/* Add Item Form */}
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
                  <h3 className="font-semibold text-gray-800">Add Item to Pantry</h3>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes />
                  </button>
                </div>
                <form onSubmit={handleAddItem} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
                      <input
                        type="text"
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        required
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., Chicken Breast"
                      />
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem({ ...newItem, quantity: parseFloat(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="1"
                        step="0.5"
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
                      <input
                        type="date"
                        value={newItem.expiryDate}
                        onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
                      <input
                        type="number"
                        value={newItem.lowStockThreshold}
                        onChange={(e) => setNewItem({ ...newItem, lowStockThreshold: parseFloat(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="1"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                      <textarea
                        value={newItem.notes}
                        onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                        rows="2"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Any additional notes..."
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition"
                  >
                    Add to Pantry
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pantry Items by Category */}
        {Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaBoxes className="text-gray-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Your pantry is empty</h3>
            <p className="text-gray-500 mb-4">Add items you have at home to track them</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Add your first item <FaPlus />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedItems).map(([category, items]) => (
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
                    <span className="text-xs text-gray-500">({items.length} items)</span>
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
                      {items.map((item) => {
                        const expiring = isExpiringSoon(item.expiryDate);
                        const lowStock = isLowStock(item);
                        
                        return (
                          <div key={item._id} className={`p-4 hover:bg-gray-50 transition ${lowStock ? 'bg-yellow-50/30' : ''}`}>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                {editingItem === item._id ? (
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                                    <input
                                      type="number"
                                      value={editForm.quantity}
                                      onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                                      className="px-2 py-1 border rounded-lg text-sm"
                                      step="0.5"
                                    />
                                    <input
                                      type="text"
                                      value={editForm.unit}
                                      onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                                      className="px-2 py-1 border rounded-lg text-sm"
                                      placeholder="unit"
                                    />
                                    <input
                                      type="date"
                                      value={editForm.expiryDate}
                                      onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                                      className="px-2 py-1 border rounded-lg text-sm"
                                    />
                                    <div className="flex gap-1">
                                      <button
                                        onClick={() => handleSaveEdit(item._id)}
                                        className="text-emerald-600 hover:text-emerald-700 p-1"
                                      >
                                        <FaSave />
                                      </button>
                                      <button
                                        onClick={() => setEditingItem(null)}
                                        className="text-gray-500 hover:text-gray-700 p-1"
                                      >
                                        <FaTimes />
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className={`font-medium ${lowStock ? 'text-yellow-800' : 'text-gray-800'}`}>
                                        {item.name}
                                      </p>
                                      {expiring && (
                                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                                          Expires soon
                                        </span>
                                      )}
                                      {lowStock && (
                                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                                          Low stock
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                      Quantity: {item.quantity} {item.unit}
                                      {item.expiryDate && (
                                        <span className="ml-2">
                                          • Expires: {new Date(item.expiryDate).toLocaleDateString()}
                                        </span>
                                      )}
                                      {item.notes && (
                                        <span className="ml-2 text-gray-400">• Note: {item.notes}</span>
                                      )}
                                    </p>
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-1">
                                {!editingItem && (
                                  <>
                                    <button
                                      onClick={() => handleQuantityChange(item._id, -1)}
                                      className="p-2 text-gray-400 hover:text-red-600 transition"
                                      title="Use one"
                                    >
                                      <FaMinus className="text-sm" />
                                    </button>
                                    <span className="text-sm font-medium text-gray-600 min-w-[30px] text-center">
                                      {item.quantity}
                                    </span>
                                    <button
                                      onClick={() => handleQuantityChange(item._id, 1)}
                                      className="p-2 text-gray-400 hover:text-emerald-600 transition"
                                      title="Add one"
                                    >
                                      <FaPlusIcon className="text-sm" />
                                    </button>
                                    <button
                                      onClick={() => handleEditItem(item)}
                                      className="p-2 text-gray-400 hover:text-emerald-600 transition"
                                      title="Edit"
                                    >
                                      <FaEdit className="text-sm" />
                                    </button>
                                    <button
                                      onClick={() => deletePantryItem(item._id)}
                                      className="p-2 text-gray-400 hover:text-red-600 transition"
                                      title="Remove"
                                    >
                                      <FaTrash className="text-sm" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Stats Footer */}
        {pantry?.items?.length > 0 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaBoxes className="text-emerald-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Items</p>
                  <p className="text-2xl font-bold text-gray-800">{pantry?.totalItems || 0}</p>
                </div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <FaExclamationTriangle className="text-yellow-600" />
                <div>
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <p className="text-2xl font-bold text-gray-800">{summary.lowStockCount}</p>
                </div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <FaClock className="text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-800">{summary.expiringCount}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PantryPage;