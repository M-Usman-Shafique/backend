import fs from "fs";
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import cloudinary from "../../configs/cloudinary.js";

export const updateProduct = async (req, res) => {
  try {
    const { title, description, brand, price, stock, categoryName } = req.body;
    const productId = req.params.id;
    const removedImages = JSON.parse(req.body.removedImages || "[]");

    // upload newImages to Cloudinary
    const imageURLs = [];
    if (req.files) {
      for (const file of req.files) {
        const filePath = file.path;

        // Upload each file to Cloudinary
        const result = await cloudinary.uploader.upload(filePath, {
          folder: "Ecommerce",
        });

        // Delete the file from local storage after upload
        fs.unlink(filePath, (err) => {
          if (err) console.error("Error deleting file:", err);
        });

        // Collect uploaded image details
        imageURLs.push({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    }

    // Remove images from Cloudinary using `removedImages` public_ids
    if (removedImages?.length > 0) {
      for (const image of removedImages) {
        try {
          await cloudinary.uploader.destroy(image.public_id);
          console.log(`${removedImages.length} images removed from Cloudinary`);
        } catch (err) {
          console.error(`Failed to delete image from Cloudinary`, err);
        }
      }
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

    // Fetch the product from MongoDB
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Remove images from MongoDB
    product.images = product.images.filter((img) => {
      const isRemoved = removedImages.some(
        (removed) => removed._id === img._id.toString()
      );

      if (isRemoved) {
        console.log(`${removedImages.length} images removed from MongoDB`);
      }
      return !isRemoved;
    });

    const previousCategoryId = product.categoryId;

    // Update product fields
    product.title = title;
    product.description = description;
    product.brand = brand;
    product.price = parseFloat(price);
    product.stock = parseInt(stock, 10);
    product.categoryId = category._id;
    product.categoryName = category.name;
    product.images.push(...imageURLs);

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
          console.log(
            `Successfully deleted empty category: ${previousCategoryId}`
          );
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