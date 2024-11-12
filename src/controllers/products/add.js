// src/controllers/products/add.js
import { Product } from "../../models/Product.js";
import {
  findOrCreateCategory,
  uploadImagesToCloudinary,
} from "../../utils/utils.js";

export const addProduct = async (req, res) => {
  try {
    // console.log("Request Files:", req.files);
    // console.log("Request Body:", req.body);

    const { title, description, brand, price, stock, categoryName } = req.body;

    const imageURLs = await uploadImagesToCloudinary(req.files);

    const category = await findOrCreateCategory(categoryName);

    // Create product instance using Product schema:
    const product = new Product({
      title: title,
      description: description,
      brand: brand,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      images: imageURLs,
      categoryId: category._id,
      categoryName: category.name,
    });
    // store the product into MongoDB:
    await product.save();

    // Send a success response to the client
    res.status(201).json(product);
  } catch (error) {
    console.error("Error storing product:", error);
    res.status(500).json({ message: "Failed to store product" });
  }
};
