// src/controllers/stripe/webhooks.js
import Stripe from "stripe";
import { Order } from "../../models/Order.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const webhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  try {
    // Verify Stripe's webhook signature
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    // Handle specific Stripe event types
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      console.log("session:", session);

      // Create the order in the database
      const order = new Order({
        userId: session.metadata.userId,
        stripeSessionId: session.id,
        products: JSON.parse(session.metadata.cartItems),
        totalPrice: session.amount_total / 100,
        status: "Paid",
      });

      await order.save();
      console.log("Order created in MongoDB:", session.id);
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error("Stripe Webhook Error:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};
