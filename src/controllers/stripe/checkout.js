// srx/controllers/stripe/checkout.js
import Stripe from "stripe";
import { Cart } from "../../models/Cart.js";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const checkout = async (req, res) => {
  const { cartItems, userId, totalPrice } = req.body;

  try {
    // Temporarily save the cart details in MongoDB
    let cart;
    try {
      cart = new Cart({
        userId,
        totalPrice,
        items: cartItems.map((item) => ({
          productId: item._id,
          title: item.title,
          quantity: item.quantity,
          price: item.price,
          imageUrl: item.images[0]?.url || "",
        })),
      });

      await cart.save();
    } catch (dbError) {
      console.error("Error saving cart to database:", dbError);
      return res
        .status(500)
        .send("Failed to save cart details. Please try again.");
    }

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
        cancel_url: `${process.env.CLIENT_URL}/cart`,
        metadata: {
          userId,
          cartId: cart._id.toString(),
        },
      });
    } catch (stripeError) {
      console.error("Error creating Stripe session:", stripeError);
      // Rollback cart creation in case of failure to avoid orphaned carts
      await Cart.findByIdAndDelete(cart._id).catch((cleanupError) =>
        console.error(
          "Error cleaning up cart after Stripe failure:",
          cleanupError
        )
      );
      return res
        .status(500)
        .send("Failed to create Stripe session. Please try again.");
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
