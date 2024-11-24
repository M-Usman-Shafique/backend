// src/controllers/products/retrieve.js
import { Product } from "../../models/Product.js";

export const getAllProducts = async (req, res) => {
  try {
    const { categoryId, categoryName, _limit, _page } = req.query;

    const limit = parseInt(_limit) || 10;
    const page = parseInt(_page) || 1;
    const skip = (page - 1) * limit;

    const filter = {};
    if (categoryId) {
      filter.categoryId = categoryId;
    }
    if (categoryName) {
      filter.categoryName = categoryName;
    }

    const products = await Product.find(filter).skip(skip).limit(limit);

    const totalProducts = await Product.countDocuments(filter);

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
    const { categoryId, categoryName, _limit, _page } = req.query;

    const limit = parseInt(_limit) || 10;
    const page = parseInt(_page) || 1;
    const skip = (page - 1) * limit;

    const filter = { status: "Visible" };
    if (categoryId) {
      filter.categoryId = categoryId;
    }
    if (categoryName) {
      filter.categoryName = categoryName;
    }

    const visibleProducts = await Product.find(filter)
      .skip(skip)
      .limit(limit);

    const totalVisibleProducts = await Product.countDocuments(filter);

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
