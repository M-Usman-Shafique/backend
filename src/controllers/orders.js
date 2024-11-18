import { Order } from "../models/Order.js";

export const getAllOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    // Fetch orders for the given userId
    const orders = await Order.find({ userId }).lean();

    const formattedOrders = orders.map((order) => ({
      _id: order._id,
      totalPrice: order.totalPrice,
      status: order.status,
      stripeSessionId: order.stripeSessionId,
      createdAt: order.createdAt,
      products: order.products.map((product) => ({
        productId: product.productId,
        title: product.title,
        price: product.price,
        quantity: product.quantity,
        imageUrl: product.imageUrl,
      })),
    }));

    res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
