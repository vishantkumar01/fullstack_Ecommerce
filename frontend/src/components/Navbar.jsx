import { useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";

function Navbar() {
  const { cartItems } = useContext(CartContext);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center">
      <Link to="/" className="font-bold text-xl text-gray-800">
        My Store
      </Link>

      <Link to="/cart" className="relative font-semibold text-gray-600 hover:text-gray-800">
        Cart {cartCount > 0 && (
          <span className="absolute top-0 right-9 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
            {cartCount}
          </span>
        )}
      </Link>
    </nav>
  );
}            


export default Navbar;