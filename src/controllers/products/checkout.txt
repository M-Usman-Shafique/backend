// srx/controllers/products/checkout.js
import Stripe from "stripe";
import jwt from "jsonwebtoken";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const checkout = async (req, res) => {
  const { cartItems, userId, totalAmount } = req.body;

  console.log("req.cookies.token:", req.cookies.token);

  try {
    // 1. Check if user is authenticated by verifying the token
    const token = req.cookies.token;
    if (!token) return res.status(401).send("Unauthorized. Please login..");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded)
      return res.status(401).send("Unauthorized access. Token is invalid");

    // 2. Calculate total amount in cents (Stripe requires amounts in cents)
    const totalAmountInCents = Math.round(totalAmount * 100);

    // 3. Create a Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: cartItems.map((item) => {
        console.log("item:", item);
        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: item.title,
              images: item.images[0].url,
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        };
      }),
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cart`,
      metadata: {
        userId,
        totalAmount,
      },
    });

    // 4. Send the session ID to the frontend for redirection
    res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Error in checkout:", error);
    res.status(500).send(`An error occurred during checkout: ${error.message}`);
  }
};
