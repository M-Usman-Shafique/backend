// src/controllers/products/retrieve.js
import { Product } from "../../models/Product.js";

export const getAllProducts = async (req, res) => {
  try {
    // Retrieve all products from the database
    const products = await Product.find();

    // Send the products back to the client
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const getVisibleProducts = async (req, res) => {
  try {
    const visibleProducts = await Product.find({ status: "visible" });

    res.status(200).json(visibleProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json("Failed to fetch visible products");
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
