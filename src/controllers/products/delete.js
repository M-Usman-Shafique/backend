// src/controllers/products/delete.js
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import cloudinary from "../../configs/cloudinary.js";

export const deleteProduct = async (req, res) => {
  const productId = req.params.id;

  try {
    const product = await Product.findById(productId);

    const categoryId = product.categoryId;

    // Delete each image from Cloudinary
    for (const image of product.images) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    // Remove the post from the database
    await Product.findByIdAndDelete(productId);

    // Check if there are any other products in the same category
    const remainingProducts = await Product.countDocuments({ categoryId });

    if (remainingProducts === 0) {
      await Category.findByIdAndDelete(categoryId);
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
};

export const deleteProducts = async (req, res) => {
  try {
    const folderName = "Ecommerce/";
    const resultCloud = await cloudinary.api.delete_resources_by_prefix(
      folderName
    );

    // Delete all products from the collection
    const delProducts = await Product.deleteMany({});
    const delCategories = await Category.deleteMany({});

    // console.log("Cloud result:", resultCloud);

    console.log(
      `${Object.keys(resultCloud.deleted).length} images, ${
        delProducts.deletedCount
      } products, and ${
        delCategories.deletedCount
      } categories have been deleted.`
    );

    // Send response to client with details of the deletion
    res.status(200).json({
      message: "Products deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting products:", error);
    res.status(500).json({ message: "Failed to delete products" });
  }
};
