// src/controllers/products/add.js
import { Product } from "../../models/Product.js";
import {
  findOrCreateCategory,
  uploadImagesToCloudinary,
} from "../../utils/utils.js";

export const addProduct = async (req, res) => {
  try {

    const { title, description, brand, price, stock, status, categoryName } = req.body;

    const imageURLs = await uploadImagesToCloudinary(req.files);

    const category = await findOrCreateCategory(categoryName);

    const product = new Product({
      title,
      description,
      brand,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      status,
      images: imageURLs,
      categoryId: category._id,
      categoryName: category.name,
    });
    await product.save();

    res.status(201).json(product);
  } catch (error) {
    console.error("Error storing product:", error);
    res.status(500).json({ message: "Failed to store product" });
  }
};
