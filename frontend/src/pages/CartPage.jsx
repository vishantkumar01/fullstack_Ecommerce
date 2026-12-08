import { useContext } from "react";
import { CartContext } from "../context/CartContext.jsx";
import { Link } from "react-router-dom";

function CartPage() {
  const { cartItems, total, removeFromCart, updateCartItemQuantity } =
    useContext(CartContext);

    console.log("Cart Items:", cartItems);

    const BASEURL = import.meta.env.VITE_Django_BASE_URL;
    console.log("Cart Items:", cartItems);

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
              {console.log(item, "cart item from cart page")}
              <div>
                <div>
                  <img
                    src={`${BASEURL}${item.ProductImage}`}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover mb-2"
                  />
                </div>
                <h2 className="text-lg font-semibold">{item.ProductName}</h2>

                <p>Price: ₹{item.ProductPrice}</p>
                <p>Quantity: {item.quantity}</p>
                <p>Subtotal: ₹{item.ProductPrice * item.quantity}</p>
              </div>

              <div className="flex items-center">
                <button
                  disabled={item.quantity <= 1}
                  onClick={() =>
                    updateCartItemQuantity(item.id, item.quantity - 1)
                  }
                  className="bg-gray-300 px-3 py-1 rounded mr-2 disabled:opacity-50"
                >
                  -
                </button>

                <button
                  onClick={() =>
                    updateCartItemQuantity
                    (item.id, item.quantity + 1)
                  }
                  className="bg-gray-300 px-3 py-1 rounded mr-2"
                >
                  +{" "}
                  {console.log(
                    "plus caluelation:- ",
                    item.id,
                    item.quantity + 1,
                  )}
                </button>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <h2 className="text-xl font-bold">Total: ₹{total}</h2>
          <Link
            to="/checkout"
            className="bg-blue-500 text-white px-4 py-2 rounded mt-4 inline-block"
          >
            Proceed to Checkout
          </Link>
        </div>
      )}
    </div>
  );
}

export default CartPage;
