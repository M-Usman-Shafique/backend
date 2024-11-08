// src/controllers/category.js
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";

export const getCategories = async (req, res) => {
  try {
    // Retrieve all products from the database
    const categories = await Category.find();

    // Send the products back to the client
    res.status(200).json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

export const getCategoryById = async (req, res) => {
  const categoryId = req.params.id;

  try {
    const category = await Category.findById(categoryId).lean();
    if (!category) return res.sendStatus(404);

    res.status(200).json(category);
  } catch (error) {
    console.error("Error retrieving category:", error);
    res.status(500).json({ message: "Failed to retrieve category" });
  }
};

export const searchByCategory = async (req, res) => {
  const { category } = req.query;

  try {
    const products = await Product.find({ category: category }).populate(
      "category"
    );

    if (!products || products.length === 0) {
      return res
        .status(404)
        .json({ message: "No products found for this category" });
    }

    return res.status(200).json(products);
  } catch (error) {
    console.error("Error retrieving products by category:", error);
    return res.status(500).json({ message: "Failed to retrieve products" });
  }
};
