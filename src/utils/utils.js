// src/utils/utils.js
import { Category } from "../models/Category.js";
import cloudinary from "../configs/cloudinary.js";

export const uploadImagesToCloudinary = async (files) => {
  // Use Promise.all to upload all files concurrently
  const imageURLs = await Promise.all(
    files.map((file) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "Ecommerce" },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve({
                url: result.secure_url,
                public_id: result.public_id,
              });
            }
          }
        );

        // Write the file buffer to the Cloudinary stream
        stream.end(file.buffer);
      });
    })
  );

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
