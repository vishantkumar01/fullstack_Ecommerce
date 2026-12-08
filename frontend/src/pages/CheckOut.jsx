import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
//import { useCart } from "../context/CartContext";
import { CartContext } from "../context/CartContext";

function CheckOut() {
    
  const BASEURL = import.meta.env.VITE_Django_BASE_URL;
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    payment_method: "Cash on Delivery",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try{
        const response = await fetch(`${BASEURL}/api/order/create/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ formData }),
        });
        const data = await response.json();
        if(response.ok){
            await fetch(`${BASEURL}/api/cart`);
            clearCart(); // Clear the cart after successful order submission
            setMessage("Order submitted successfully!");
            setTimeout(() => {
                navigate("/"); // Redirect to home page after 2 seconds
            }, 2000);
        } else {
            setMessage(data.error || "Failed to submit order. Please try again.");
        }
        
    } catch (error) {
        console.error("Error submitting order:", error);
        setMessage("Failed to submit order. Please try again.");
    }
  };

  return (
    <div>
      <h1>Checkout</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Name:
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </label>
        <br />
        <textarea name="address" id="" placeholder="Enter your address" value={formData.address} onChange={handleChange} required></textarea>
        <br />
        <label>
          Phone:
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
        </label>
        <br />
        <label>
          Payment Method:
          <select name="payment_method" value={formData.payment_method} onChange={handleChange} required>
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Credit Card">Credit Card</option>
          </select>
        </label>
        <br />
        <button type="submit">Submit Order</button>
      </form>
    </div>
  );
}

export default CheckOut;