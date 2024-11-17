// srx/controllers/stripe/checkout.js
import Stripe from "stripe";
import jwt from "jsonwebtoken";
import { Cart } from "../../models/Cart.js";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const checkout = async (req, res) => {
  const { cartItems, userId, totalPrice } = req.body;
  const token = req.cookies.token;

  try {
    // Checking if the user is authenticated or not
    if (!token) return res.status(401).send("Unauthorized. Please login..");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded)
      return res.status(401).send("Unauthorized access. Token is invalid");

    // Temporarily save the cart details in MongoDB
    const cart = new Cart({
      userId,
      totalPrice,
      items: cartItems.map((item) => ({
        productId: item._id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        imageUrl: item.images[0].url,
      })),
    });

    await cart.save();
    //  Creating Stripe's checkout session
    const session = await stripe.checkout.sessions.create({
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

    // Sending Stripe's checkout session URL to the frontend for redirection
    res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Error in checkout:", error);
    res.status(500).send(`An error occurred during checkout: ${error.message}`);
  }
};
