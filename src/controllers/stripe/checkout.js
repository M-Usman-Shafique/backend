// srx/controllers/stripe/checkout.js
import Stripe from "stripe";
import { Order } from "../../models/Order.js";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const checkout = async (req, res) => {
  const { cartItems, userId, totalPrice } = req.body;

  try {
    // Create Stripe's checkout session
    let session;
    try {
      session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: cartItems.map((item) => {
          // console.log("item:", item);
          return {
            price_data: {
              currency: "usd",
              product_data: {
                name: item.title,
                images: item.images.map((image) => image.url),
              },
              unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
          };
        }),
        mode: "payment",
        success_url: `${process.env.CLIENT_URL}/order/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.CLIENT_URL}/order/cancel?session_id={CHECKOUT_SESSION_ID}`,
        metadata: {
          userId,
        },
      });
    } catch (stripeError) {
      console.error("Error creating Stripe session:", stripeError);
      return res
        .status(500)
        .send("Failed to create Stripe session. Please try again.");
    }

    let order;
    try {
      order = new Order({
        userId,
        totalPrice,
        stripeSessionId: session.id,
        products: cartItems.map((item) => ({
          productId: item._id,
          title: item.title,
          quantity: item.quantity,
          price: item.price,
          imageUrl: item.images[0]?.url || "",
        })),
      });

      await order.save();
    } catch (err) {
      console.error("Error saving order to database:", err);
      return res
        .status(500)
        .send("Failed to save order's details. Please try again.");
    }
    // Sending Stripe's checkout session URL to the frontend for redirection
    res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Unexpected error in checkout:", error);
    res
      .status(500)
      .send(`An unexpected error occurred during checkout: ${error.message}`);
  }
};
