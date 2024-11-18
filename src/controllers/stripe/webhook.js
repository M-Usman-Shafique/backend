// src/controllers/stripe/webhooks.js
import { Order } from "../../models/Order.js";
import { stripe } from "./checkout.js";

export const webhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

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

  if (
    event.type === "checkout.session.completed" ||
    event.type === "payment_intent.succeeded"
  ) {
    console.log("Payment succeeded. Order is placed.");
  } else if (event.type === "checkout.session.expired") {
    try {
      const stripeSessionId = session.id;
      const deletedOrder = await Order.findOneAndDelete({ stripeSessionId });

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
