import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const BASEURL = import.meta.env.VITE_Django_BASE_URL;
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);

  // fetch cart items

  const fetchCart = async () => {
    try {
      const response = await fetch(`${BASEURL}/api/cart/`);
      if (!response.ok) {
        throw new Error("Failed to fetch cart items");
      }
      const data = await response.json();
      console.log("data", data);
      setCartItems(data.items || []);
      setTotal(data.total_price || 0);
    } catch (error) {
      console.error("Error fetching cart items:", error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // add to cart

  const addToCart = async (item) => {
    try {
      const response = await fetch(`${BASEURL}/api/cart/add/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ product_id: item.id }),
      });

      console.log("Adding item to cart:", item);

      fetchCart(); // Refresh cart after adding an item

      if (!response.ok) {
        throw new Error("Failed to add item to cart");
      }

      const data = await response.json();
      setCartItems(data.cart.items || []);
      setTotal(data.total_price || 0);
      // console.log("Item added to cart:", data.cart.items[0].id);
    } catch (error) {
      console.error("Error adding item to cart:", error);
    }
  };

  // Remove from cart

  const removeFromCart = async (item_id) => {
    try {
      const response = await fetch(`${BASEURL}/api/cart/remove/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_id: item_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove item");
      }

      console.log("Remove Response:", data);

      await fetchCart();
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // update quantity

  const updateCartItemQuantity = async (item_id, quantity) => {
    if (quantity < 1) {
      await removeFromCart(item_id);
      return;
    }

    try {
      const response = await fetch(`${BASEURL}/api/cart/update/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_id: item_id,
          quantity: quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update quantity");
      }

      await fetchCart();
    } catch (error) {
      console.error("Error updating cart quantity:", error);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setTotal(0);
  };

  return (
    <CartContext.Provider
      value={{
        clearCart,
        cartItems,
        total,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};;
