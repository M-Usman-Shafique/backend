// src/controllers/products/update.js
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import {
  deleteImagesFromCloudinary,
  findOrCreateCategory,
  updateProductImages,
  uploadImagesToCloudinary,
} from "../../utils/utils.js";

export const updateProduct = async (req, res) => {
  try {
    const { title, description, brand, price, stock, status, categoryName } =
      req.body;
    const productId = req.params.id;
    const removedImages = JSON.parse(req.body.removedImages || "[]");

    const newImages = req.files
      ? await uploadImagesToCloudinary(req.files)
      : [];

    // Remove images from Cloudinary
    if (removedImages?.length > 0) {
      await deleteImagesFromCloudinary(removedImages);
    }

    const category = await findOrCreateCategory(categoryName);

    // Fetch the product from MongoDB
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Remove images from MongoDB
    updateProductImages(product, removedImages, newImages);

    const previousCategoryId = product.categoryId;

    // Update product fields
    product.title = title;
    product.description = description;
    product.brand = brand;
    product.price = parseFloat(price);
    product.stock = parseInt(stock, 10);
    product.status = status;
    product.categoryId = category._id;
    product.categoryName = category.name;

    // Save updated product to MongoDB
    await product.save();

    // Check if the previous category has any products remaining
    if (!previousCategoryId?.equals(category._id)) {
      const remainingProducts = await Product.countDocuments({
        categoryId: previousCategoryId,
      });
      if (remainingProducts === 0) {
        try {
          await Category.findByIdAndDelete(previousCategoryId);
          console.log(`An empty cateogory is deleted`);
        } catch (categoryError) {
          console.error(
            `Failed to delete empty category: ${previousCategoryId}`,
            categoryError
          );
        }
      }
    }

    // Send a success response with updated product data
    res.status(200).json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
};
