// src/controllers/stripe/success.js
import { Order } from "../../models/Order.js";
import { stripe } from "./checkout.js";

export const success = async (req, res) => {
  const { session_id } = req.query;

  if (!session_id) {
    return res.status(400).json({ message: "Session ID is required." });
  }

  try {
    // Retrieve the Stripe session details
    const session = await stripe.checkout.sessions.retrieve(session_id);

    const sessionId = session.id;

    // Find the corresponding order in the database using the session_id
    const order = await Order.findOne({ stripeSessionId: sessionId }).lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Return the order details as a response
    res.status(200).json(order);
  } catch (error) {
    console.error("Error fetching order details:", error);
    res.status(500).json({ message: "Failed to fetch order details." });
  }
};
