// src/utils/utils.js
import fs from "fs";
import { Category } from "../models/Category.js";
import cloudinary from "../configs/cloudinary.js";

export const uploadImagesToCloudinary = async (files) => {
  const imageURLs = [];
  for (const file of files) {
    const filePath = file.path;

    const result = await cloudinary.uploader.upload(filePath, {
      folder: "Ecommerce",
    });

    // Delete file from disk after uploading to Cloudinary
    fs.unlink(filePath, (err) => {
      if (err) console.error("Error deleting file:", err);
      else console.log("File deleted from disk storage");
    });

    imageURLs.push({
      url: result.secure_url,
      public_id: result.public_id,
    });
  }
  return imageURLs;
};

export const findOrCreateCategory = async (categoryName) => {
  let category = await Category.findOne({ name: categoryName });
  if (!category) {
    category = new Category({
      name: categoryName,
      slug: categoryName.toLowerCase().replace(/ /g, "-"),
    });
    await category.save();
  }
  return category;
};

export const deleteImagesFromCloudinary = async (images) => {
  for (const image of images) {
    try {
      await cloudinary.uploader.destroy(image.public_id);
      console.log(`${images.length} images removed from Cloudinary`);
    } catch (err) {
      console.error("Failed to delete image from Cloudinary", err);
    }
  }
};

export const updateProductImages = (product, removedImages, newImages) => {
  product.images = product.images.filter(
    (img) =>
      !removedImages.some((removed) => removed._id === img._id.toString())
  );
  product.images.push(...newImages);
  return product.images;
};
