// src/controllers/category.js
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";

export const adminCategories = async (req, res) => {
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

export const publicCategories = async (req, res) => {
  try {
    // Retrieve categories that have at least one product with visible status
    const categories = await Category.find().lean(); // Retrieve all categories first

    // Filter categories based on associated visible products
    const filteredCategories = await Promise.all(
      categories.map(async (category) => {
        const hasVisibleProducts = await Product.exists({
          categoryId: category._id,
          status: "Visible",
        });
        return hasVisibleProducts ? category : null;
      })
    );

    // Remove null values (categories without visible products)
    const validCategories = filteredCategories.filter((category) => category);

    res.status(200).json(validCategories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

export const adminCategorySearch = async (req, res) => {
  const { categoryId } = req.query;

  try {
    const products = await Product.find({ categoryId }).populate("categoryId");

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

export const publicCategorySearch = async (req, res) => {
  const { categoryId } = req.query;

  try {
    const products = await Product.find({
      categoryId,
      status: "Visible",
    }).populate("categoryId");

    if (!products || products.length === 0) {
      return res
        .status(404)
        .json({ message: "No visible products found for this category" });
    }

    return res.status(200).json(products);
  } catch (error) {
    console.error("Error retrieving products by category:", error);
    return res.status(500).json({ message: "Failed to retrieve products" });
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
