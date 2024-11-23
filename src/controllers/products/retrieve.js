// src/controllers/products/retrieve.js
import { Product } from "../../models/Product.js";

export const getAllProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query._limit) || 10;
    const page = parseInt(req.query._page) || 1;

    const skip = (page - 1) * limit;

    // Fetch the products based on limit and skip
    const products = await Product.find().skip(skip).limit(limit);

    // Get total product count
    const totalProducts = await Product.countDocuments();

    // Calculate next cursor (skip + limit) or null if it's the last page
    const nextCursor = skip + limit < totalProducts ? skip + limit : null;

    res.status(200).json({
      products,
      meta: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        nextCursor,
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const getVisibleProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query._limit) || 10;
    const page = parseInt(req.query._page) || 1;

    const skip = (page - 1) * limit;

    const visibleProducts = await Product.find({ status: "Visible" })
      .skip(skip)
      .limit(limit);

    const totalVisibleProducts = await Product.countDocuments({
      status: "Visible",
    });

    const nextCursor =
      skip + limit < totalVisibleProducts ? skip + limit : null;

    res.status(200).json({
      products: visibleProducts,
      meta: {
        currentPage: page,
        totalPages: Math.ceil(totalVisibleProducts / limit),
        totalVisibleProducts,
        nextCursor,
      },
    });
  } catch (error) {
    console.error("Error fetching visible products:", error);
    res.status(500).json({ message: "Failed to fetch visible products" });
  }
};

export const getProductById = async (req, res) => {
  const productId = req.params.id;

  try {
    const product = await Product.findById(productId).lean();
    if (!product) return res.sendStatus(404);

    res.status(200).json(product);
  } catch (error) {
    console.error("Error retrieving product:", error);
    res.status(500).json({ message: "Failed to retrieve product" });
  }
};
