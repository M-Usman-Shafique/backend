// src/controllers/stripe/webhooks.js
import { Order } from "../../models/Order.js";
import { stripe } from "./checkout.js";

export const webhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  console.log("sig:", sig);
  console.log("request body:", req.body);
  console.log("secret:", process.env.STRIPE_WEBHOOK_SECRET);

  let event;
  try {
    // Verify the webhook signature
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const session = event.data.object;
  console.log("session:", session);

  if (event.type === "checkout.session.completed") {
    try {
      const updatedOrder = await Order.findOneAndUpdate(
        { stripeSessionId: session.id, status: "Cancelled" },
        { status: "Processing" },
        { new: true }
      );
      if (updatedOrder) {
        console.log(
          `Payment succeeded... Order ${updatedOrder._id} is in Processing phase now.`
        );
      } else {
        console.log(`No cancelled order found with session ID: ${session.id}`);
      }
    } catch (err) {
      console.error("Error updating order status:", err);
    }
  } else if (event.type === "checkout.session.expired") {
    console.log("Events:", event.type);
    try {
      const deletedOrder = await Order.findOneAndDelete({
        stripeSessionId: session.id,
      });

      if (deletedOrder) {
        console.log(
          `Order with stripeSessionId: ${stripeSessionId} deleted from MongoDB.`
        );
      } else {
        console.log(
          `No order found in MongoDB for stripeSessionId: ${stripeSessionId}`
        );
      }
    } catch (err) {
      console.error("Error deleting order:", err);
    }
  }
  res.status(200).json({ received: true });
};
