// src/controllers/stripe/webhooks.js
import mongoose from "mongoose";
import { Order } from "../../models/Order.js";
import { Cart } from "../../models/Cart.js";
import { stripe } from "./checkout.js";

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
    if (
      event.type === "checkout.session.completed" ||
      event.type === "payment_intent.succeeded"
    ) {
      const session = event.data.object;

      if (
        !session.metadata ||
        !session.metadata.cartId ||
        !session.metadata.userId
      ) {
        return res.status(400).send("Invalid metadata in session object.");
      }

      try {
        // Retrieve cart data using cartId from metadata
        const cart = await Cart.findById(session.metadata.cartId);

        if (!cart) {
          console.error(`Cart not found for ID: ${session.metadata.cartId}`);
          return res
            .status(400)
            .send(`Cart not found: ${session.metadata.cartId}`);
        }

        // Create the order in the database
        const order = new Order({
          userId: session.metadata.userId,
          stripeSessionId: session.id,
          products: cart.items.map((item) => ({
            productId: new mongoose.Types.ObjectId(item.productId),
            price: item.price,
            quantity: item.quantity,
            title: item.title,
            imageUrl: item.imageUrl,
          })),
          totalPrice: cart.totalPrice,
          status: "Pending",
        });

        await order.save();
        console.log("Order created in MongoDB");
        await Cart.findByIdAndDelete(cart._id);
        console.log("Cart deleted from MongoDB");
      } catch (err) {
        console.error("MongoDB operation failed:", err);
        return res.status(500).send("MongoDB error occurred.");
      }
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error("Stripe Webhook Error:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};
