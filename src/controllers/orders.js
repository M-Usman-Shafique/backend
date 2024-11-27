import { Order } from "../models/Order.js";
import { User } from "../models/User.js";

export const getAllOrders = async (req, res) => {
  // console.log(req.user);
  // console.log(req.params);

  const { userId, role } = req.user;

  if (!role) {
    return res
      .status(400)
      .json({ success: false, message: "Role is missing in the request" });
  }

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is missing in the request" });
  }

  try {
    let orders;
    if (role === "Admin") {
      orders = await Order.find().lean();
    } else {
      orders = await Order.find({ userId }).lean();
    }

    // Retrieve user details for each order
    const userIds = [...new Set(orders.map((order) => order.userId))];
    const users = await User.find({ _id: { $in: userIds } }).lean();

    // Create a lookup for user details
    const userLookup = users.reduce((acc, user) => {
      acc[user._id] = {
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar.url,
      };
      return acc;
    }, {});

    const formattedOrders = orders.map((order) => {
      // console.log("user data:", userLookup[order.userId]);
      return {
        _id: order._id,
        totalPrice: order.totalPrice,
        status: order.status,
        stripeSessionId: order.stripeSessionId,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        products: order.products.map((product) => ({
          productId: product.productId,
          title: product.title,
          price: product.price,
          quantity: product.quantity,
          imageUrl: product.imageUrl,
        })),
        user: userLookup[order.userId] || null,
      };
    });

    res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch orders." });
  }
};
