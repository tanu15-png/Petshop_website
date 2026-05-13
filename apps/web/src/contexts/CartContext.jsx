
import React, { createContext, useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem('petbaddies_cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
    
    if (pb.authStore.isValid) {
      syncCartWithDatabase();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('petbaddies_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const syncCartWithDatabase = async () => {
    if (!pb.authStore.isValid) return;

    try {
      const dbCart = await pb.collection('cart').getFullList({
        filter: `userId = "${pb.authStore.model.id}"`,
        $autoCancel: false
      });

      const mergedCart = [...cartItems];
      
      for (const dbItem of dbCart) {
        const existingIndex = mergedCart.findIndex(item => item.productId === dbItem.productId);
        if (existingIndex >= 0) {
          mergedCart[existingIndex].quantity = Math.max(mergedCart[existingIndex].quantity, dbItem.quantity);
        } else {
          mergedCart.push(dbItem);
        }
      }

      setCartItems(mergedCart);
    } catch (error) {
      console.error('Cart sync error:', error);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    setLoading(true);
    try {
      const existingIndex = cartItems.findIndex(item => item.productId === product.id);
      
      if (existingIndex >= 0) {
        const updatedCart = [...cartItems];
        updatedCart[existingIndex].quantity += quantity;
        setCartItems(updatedCart);
      } else {
        const newItem = {
          productId: product.id,
          quantity,
          product
        };
        setCartItems([...cartItems, newItem]);
      }

      if (pb.authStore.isValid) {
        const existingDbItem = await pb.collection('cart').getFullList({
          filter: `userId = "${pb.authStore.model.id}" && productId = "${product.id}"`,
          $autoCancel: false
        });

        if (existingDbItem.length > 0) {
          await pb.collection('cart').update(existingDbItem[0].id, {
            quantity: existingDbItem[0].quantity + quantity
          }, { $autoCancel: false });
        } else {
          await pb.collection('cart').create({
            userId: pb.authStore.model.id,
            productId: product.id,
            quantity
          }, { $autoCancel: false });
        }
      }

      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
      console.error('Add to cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    setLoading(true);
    try {
      setCartItems(cartItems.filter(item => item.productId !== productId));

      if (pb.authStore.isValid) {
        const dbItem = await pb.collection('cart').getFullList({
          filter: `userId = "${pb.authStore.model.id}" && productId = "${productId}"`,
          $autoCancel: false
        });

        if (dbItem.length > 0) {
          await pb.collection('cart').delete(dbItem[0].id, { $autoCancel: false });
        }
      }

      toast.success('Removed from cart');
    } catch (error) {
      toast.error('Failed to remove from cart');
      console.error('Remove from cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }

    setLoading(true);
    try {
      const updatedCart = cartItems.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      );
      setCartItems(updatedCart);

      if (pb.authStore.isValid) {
        const dbItem = await pb.collection('cart').getFullList({
          filter: `userId = "${pb.authStore.model.id}" && productId = "${productId}"`,
          $autoCancel: false
        });

        if (dbItem.length > 0) {
          await pb.collection('cart').update(dbItem[0].id, { quantity }, { $autoCancel: false });
        }
      }
    } catch (error) {
      toast.error('Failed to update quantity');
      console.error('Update quantity error:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      setCartItems([]);

      if (pb.authStore.isValid) {
        const dbCart = await pb.collection('cart').getFullList({
          filter: `userId = "${pb.authStore.model.id}"`,
          $autoCancel: false
        });

        for (const item of dbCart) {
          await pb.collection('cart').delete(item.id, { $autoCancel: false });
        }
      }

      toast.success('Cart cleared');
    } catch (error) {
      toast.error('Failed to clear cart');
      console.error('Clear cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
