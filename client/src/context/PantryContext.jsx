import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import pantryService from '../services/pantryService';
import toast from 'react-hot-toast';

const PantryContext = createContext({});

export const usePantry = () => useContext(PantryContext);

const initialSummary = {
  totalItems: 0,
  lowStockItems: [],
  expiringSoonItems: [],
  lowStockCount: 0,
  expiringCount: 0,
};

export const PantryProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [pantry, setPantry] = useState(null);
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(false);
  const [expiringItems, setExpiringItems] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);

  // Wipe all pantry state from memory - must run on logout and before
  // fetching a new user's data to avoid showing a previous user's pantry.
  const resetState = () => {
    setPantry(null);
    setSummary(initialSummary);
    setExpiringItems([]);
    setLowStockItems([]);
  };

  const fetchPantry = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await pantryService.getPantry();
      if (data.success) {
        setPantry(data.pantry);
      }
    } catch (error) {
      console.error('Failed to fetch pantry:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await pantryService.getPantrySummary();
      if (data.success) {
        setSummary({
          totalItems: data.totalItems,
          lowStockItems: data.lowStockItems || [],
          expiringSoonItems: data.expiringSoonItems || [],
          lowStockCount: data.lowStockCount || 0,
          expiringCount: data.expiringCount || 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    }
  };

  const fetchExpiringItems = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await pantryService.getExpiringItems();
      if (data.success) {
        setExpiringItems(data.items);
      }
    } catch (error) {
      console.error('Failed to fetch expiring items:', error);
    }
  };

  const fetchLowStockItems = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await pantryService.getLowStockItems();
      if (data.success) {
        setLowStockItems(data.items);
      }
    } catch (error) {
      console.error('Failed to fetch low stock items:', error);
    }
  };

  const addPantryItem = async (itemData) => {
    try {
      const data = await pantryService.addPantryItem(itemData);
      if (data.success) {
        setPantry(data.pantry);
        await fetchSummary();
        toast.success('Item added to pantry');
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add item');
      return false;
    }
  };

  const updatePantryItem = async (itemId, updates) => {
    try {
      const data = await pantryService.updatePantryItem(itemId, updates);
      if (data.success) {
        setPantry(data.pantry);
        await fetchSummary();
        toast.success('Item updated');
        return true;
      }
    } catch (error) {
      toast.error('Failed to update item');
      return false;
    }
  };

  const updateQuantity = async (itemId, change) => {
    try {
      const data = await pantryService.updateQuantity(itemId, change);
      if (data.success) {
        setPantry(data.pantry);
        await fetchSummary();
        return true;
      }
    } catch (error) {
      toast.error('Failed to update quantity');
      return false;
    }
  };

  const deletePantryItem = async (itemId) => {
    try {
      const data = await pantryService.deletePantryItem(itemId);
      if (data.success) {
        setPantry(data.pantry);
        await fetchSummary();
        toast.success('Item removed');
        return true;
      }
    } catch (error) {
      toast.error('Failed to remove item');
      return false;
    }
  };

  const moveFromShoppingListToPantry = async (itemIds) => {
    try {
      const data = await pantryService.moveFromShoppingListToPantry(itemIds);
      if (data.success) {
        setPantry(data.pantry);
        await fetchSummary();
        toast.success(`${itemIds.length} items moved to pantry`);
        return true;
      }
    } catch (error) {
      toast.error('Failed to move items');
      return false;
    }
  };

  const clearPantry = async () => {
    if (window.confirm('Are you sure you want to clear your entire pantry?')) {
      try {
        const data = await pantryService.clearPantry();
        if (data.success) {
          setPantry(data.pantry);
          await fetchSummary();
          toast.success('Pantry cleared');
          return true;
        }
      } catch (error) {
        toast.error('Failed to clear pantry');
        return false;
      }
    }
    return false;
  };

  // Reset immediately on logout, then fetch fresh data scoped to whichever
  // user is currently authenticated.
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      resetState();
      fetchPantry();
      fetchSummary();
      fetchExpiringItems();
      fetchLowStockItems();
    } else {
      resetState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  const value = {
    pantry,
    summary,
    loading,
    expiringItems,
    lowStockItems,
    fetchPantry,
    fetchSummary,
    addPantryItem,
    updatePantryItem,
    updateQuantity,
    deletePantryItem,
    moveFromShoppingListToPantry,
    clearPantry,
  };

  return (
    <PantryContext.Provider value={value}>
      {children}
    </PantryContext.Provider>
  );
};