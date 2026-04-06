import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  imageUrl: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isInCart: (productId: string, size: string, color: string) => boolean;
  getCartItem: (productId: string, size: string, color: string) => CartItem | undefined;
  openCart: () => void;
  closeCart: () => void;
  isCartOpen: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('dunn-trippin-cart');
    if (savedCart && savedCart !== 'undefined') {
      try {
        const parsedCart = JSON.parse(savedCart);
        setItems(parsedCart);
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        localStorage.removeItem('dunn-trippin-cart');
      }
    }
  }, []);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem('dunn-trippin-cart', JSON.stringify(items));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [items]);

  // Generate unique key for cart item
  const getItemKey = (productId: string, size: string, color: string) => {
    return `${productId}-${size}-${color}`;
  };

  const addItem = (newItem: Omit<CartItem, 'quantity'>, quantity: number = 1) => {
    setItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(
        item => getItemKey(item.productId, item.size, item.color) === 
                getItemKey(newItem.productId, newItem.size, newItem.color)
      );

      if (existingItemIndex >= 0) {
        // Item already exists, increase quantity by the specified amount
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += quantity;
        return updatedItems;
      } else {
        // New item, add to cart with specified quantity
        return [...prevItems, { ...newItem, quantity }];
      }
    });
  };

  const removeItem = (productId: string, size: string, color: string) => {
    setItems(prevItems => 
      prevItems.filter(
        item => getItemKey(item.productId, item.size, item.color) !== 
                getItemKey(productId, size, color)
      )
    );
  };

  const updateQuantity = (productId: string, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, size, color);
      return;
    }

    setItems(prevItems => 
      prevItems.map(item => 
        getItemKey(item.productId, item.size, item.color) === getItemKey(productId, size, color)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const isInCart = (productId: string, size: string, color: string) => {
    return items.some(
      item => getItemKey(item.productId, item.size, item.color) === 
              getItemKey(productId, size, color)
    );
  };

  const getCartItem = (productId: string, size: string, color: string) => {
    return items.find(
      item => getItemKey(item.productId, item.size, item.color) === 
              getItemKey(productId, size, color)
    );
  };

  const openCart = () => {
    // Force scroll to top before opening cart
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    setIsCartOpen(true);
  };

  const closeCart = () => {
    setIsCartOpen(false);
  };

  const value: CartContextType = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isInCart,
    getCartItem,
    openCart,
    closeCart,
    isCartOpen
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {/* Cart will be rendered by Layout component */}
    </CartContext.Provider>
  );
};