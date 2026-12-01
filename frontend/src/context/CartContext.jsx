import { createContext, useContext, useState } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Add a function to add items to the cart
  const addToCart = (item) => {

    const existingItem = cartItems.find((item) => item.id === item.id);
    if (existingItem) {
      // If the item already exists in the cart, update its quantity
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === item.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } 
    else {
      // If the item doesn't exist in the cart, add it with a quantity of 1
      setCartItems([...cartItems,{product: item, quantity: 1}]);
    }
  };

  // Add a function to remove items from the cart
  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  //update quantity of item in cart
  const updateCartItemQuantity = (id, quantity) => {

    if (quantity <= 1) {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  }
}


  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateCartItemQuantity }}>
      {children}
    </CartContext.Provider>
  );
}