import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import shoppingListService from '../services/shoppingListService';
import toast from 'react-hot-toast';

const ShoppingListContext = createContext({});

export const useShoppingList = () => useContext(ShoppingListContext);

export const ShoppingListProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [shoppingList, setShoppingList] = useState(null);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [completedItems, setCompletedItems] = useState(0);

  // Wipe all shopping-list state from memory - must run on logout and
  // before fetching a new user's data to avoid leaking a previous user's list.
  const resetState = () => {
    setShoppingList(null);
    setSummary({});
    setTotalItems(0);
    setCompletedItems(0);
  };

  const fetchShoppingList = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await shoppingListService.getShoppingList();
      if (data.success) {
        setShoppingList(data.shoppingList);
        setTotalItems(data.shoppingList.totalItems || 0);
        setCompletedItems(data.shoppingList.completedItems || 0);
      }
    } catch (error) {
      console.error('Failed to fetch shopping list:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await shoppingListService.getShoppingListSummary();
      if (data.success) {
        setSummary(data.summary);
        setTotalItems(data.totalItems);
        setCompletedItems(data.completedItems);
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    }
  };

  const addRecipeToShoppingList = async (recipeId, consolidate = true) => {
    try {
      const data = await shoppingListService.addRecipeToShoppingList(recipeId, consolidate);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success('Recipe added to shopping list');
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add recipe');
      return false;
    }
  };

  const addRecipesToShoppingList = async (recipeIds, consolidate = true) => {
    try {
      const data = await shoppingListService.addRecipesToShoppingList(recipeIds, consolidate);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success(`${recipeIds.length} recipes added to shopping list`);
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add recipes');
      return false;
    }
  };

  const addCustomItem = async (itemData) => {
    try {
      const data = await shoppingListService.addCustomItem(itemData);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success('Item added to shopping list');
        return true;
      }
    } catch (error) {
      toast.error('Failed to add item');
      return false;
    }
  };

  const toggleItemChecked = async (itemId) => {
    try {
      const data = await shoppingListService.toggleItemChecked(itemId);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        return true;
      }
    } catch (error) {
      toast.error('Failed to update item');
      return false;
    }
  };

  const updateItem = async (itemId, updates) => {
    try {
      const data = await shoppingListService.updateShoppingListItem(itemId, updates);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success('Item updated');
        return true;
      }
    } catch (error) {
      toast.error('Failed to update item');
      return false;
    }
  };

  const deleteItem = async (itemId) => {
    try {
      const data = await shoppingListService.deleteShoppingListItem(itemId);
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success('Item removed');
        return true;
      }
    } catch (error) {
      toast.error('Failed to remove item');
      return false;
    }
  };

  const clearCheckedItems = async () => {
    try {
      const data = await shoppingListService.clearCheckedItems();
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success('Checked items removed');
        return true;
      }
    } catch (error) {
      toast.error('Failed to clear checked items');
      return false;
    }
  };

  const clearAllItems = async () => {
    if (window.confirm('Are you sure you want to clear your entire shopping list?')) {
      try {
        const data = await shoppingListService.clearAllItems();
        if (data.success) {
          setShoppingList(data.shoppingList);
          await fetchSummary();
          toast.success('Shopping list cleared');
          return true;
        }
      } catch (error) {
        toast.error('Failed to clear shopping list');
        return false;
      }
    }
    return false;
  };

  const updateListName = async (name) => {
    try {
      const data = await shoppingListService.updateShoppingListName(name);
      if (data.success) {
        setShoppingList(data.shoppingList);
        toast.success('List name updated');
        return true;
      }
    } catch (error) {
      toast.error('Failed to update list name');
      return false;
    }
  };

  const moveCheckedToPantry = async () => {
    try {
      const data = await shoppingListService.moveCheckedToPantry();
      if (data.success) {
        setShoppingList(data.shoppingList);
        await fetchSummary();
        toast.success(data.message || 'Items moved to pantry');
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to move items to pantry');
      return false;
    }
  };

  // Reset immediately on logout, then fetch fresh data scoped to whichever
  // user is currently authenticated.
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      resetState();
      fetchShoppingList();
      fetchSummary();
    } else {
      resetState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  const value = {
    shoppingList,
    summary,
    loading,
    totalItems,
    completedItems,
    fetchShoppingList,
    fetchSummary,
    addRecipeToShoppingList,
    addRecipesToShoppingList,
    addCustomItem,
    toggleItemChecked,
    updateItem,
    deleteItem,
    clearCheckedItems,
    clearAllItems,
    updateListName,
    moveCheckedToPantry,
  };

  return (
    <ShoppingListContext.Provider value={value}>
      {children}
    </ShoppingListContext.Provider>
  );
};