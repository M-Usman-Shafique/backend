// src/controllers/products.js
import fs from "fs";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import cloudinary from "../configs/cloudinary.js";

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

export const getProducts = async (req, res) => {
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
