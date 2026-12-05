import { useContext } from "react";
import { CartContext } from "../context/CartContext.jsx";

function CartPage() {
  const { cartItems, removeFromCart, updateCartItemQuantity } =
    useContext(CartContext);

  const total = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between mb-4 border-b pb-4"
            >
              <div>
                <h2 className="text-lg font-semibold">{item.product.name}</h2>

                <p>Price: ₹{item.product.price}</p>
                <p>Quantity: {item.quantity}</p>
                <p>Subtotal: ₹{item.product.price * item.quantity}</p>
              </div>

              <div className="flex items-center">
                <button
                  disabled={item.quantity <= 1}
                  onClick={() =>
                    updateCartItemQuantity(item.product.id, item.quantity - 1)
                  }
                  className="bg-gray-300 px-3 py-1 rounded mr-2 disabled:opacity-50"
                >
                  -
                </button>

                <button
                  onClick={() =>
                    updateCartItemQuantity(item.product.id, item.quantity + 1)
                  }
                  className="bg-gray-300 px-3 py-1 rounded mr-2"
                >
                  +
                </button>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <h2 className="text-xl font-bold">Total: ₹{total.toFixed(2)}</h2>
        </div>
      )}
    </div>
  );
}

export default CartPage;
