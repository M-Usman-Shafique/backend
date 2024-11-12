import fs from "fs";
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import cloudinary from "../../configs/cloudinary.js";

export const addProduct = async (req, res) => {
  try {
    // console.log("Request Files:", req.files);
    // console.log("Request Body:", req.body);

    const { title, description, brand, price, stock, categoryName } = req.body;

    const imageURLs = [];

    for (const file of req.files) {
      const filePath = file.path;

      // Upload file to Cloudinary
      const result = await cloudinary.uploader.upload(filePath, {
        folder: "Ecommerce",
      });

      // Delete file from disk storage after successful upload
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting file:", err);
        else console.log("File deleted from disk storage");
      });

      // Store both URL and public ID
      imageURLs.push({
        url: result.secure_url,
        public_id: result.public_id,
      });
    }

    // Find or create category
    let category = await Category.findOne({ name: categoryName });
    if (!category) {
      category = new Category({
        name: categoryName,
        slug: categoryName.toLowerCase().replace(/ /g, "-"),
      });
      await category.save();
    }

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