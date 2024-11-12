// src/controllers/products/search.js
import { Product } from "../../models/Product.js";

export const searchByTitle = async (req, res) => {
    const { title } = req.query;
  
    if (!title) {
      return res
        .status(400)
        .json({ message: "Title query parameter is required" });
    }
  
    try {
      const products = await Product.find({
        title: { $regex: title, $options: "i" },
      });
  
      if (products.length === 0) {
        return res.status(404).json({ message: "No products found" });
      }
  
      return res.status(200).json(products);
    } catch (error) {
      console.error("Error retrieving products:", error);
      return res.status(500).json({ message: "Failed to retrieve products" });
    }
  };