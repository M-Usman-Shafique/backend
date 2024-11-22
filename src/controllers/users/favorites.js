// src/controllers/users/favorites.js
import { User } from "../../models/User.js";
import { Product } from "../../models/Product.js";

export const getFavorites = async (req, res) => {
  const { userId } = req.user;

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is missing in the request" });
  }

  try {
    const user = await User.findById(userId).populate("favorites");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({ favorites: user.favorites });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error." });
  }
};

export const addToFavorites = async (req, res) => {
  const { productId } = req.body;
  const { userId } = req.user;

  if (!userId) {
    console.log("userId is missing...");
    return res
      .status(400)
      .json({ success: false, message: "User ID is missing in the request" });
  }

  try {
    // Check if the product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Add to favorites if not already present
    if (user.favorites.includes(productId)) {
      console.log("Product already exists...");
      return res
        .status(400)
        .json({ message: "Product already exists in favorites." });
    }

    user.favorites.push(productId);
    await user.save();

    res.status(200).json({
      message: "Product added to favorites.",
      favorites: user.favorites,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error." });
  }
};

export const deleteFavorite = async (req, res) => {
  try {
    const { userId } = req.user;
    const productId = req.params.id;
    
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is missing in the request" });
    }

    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "Product ID is missing in params" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Remove the product ID from the favorites array
    user.favorites = user.favorites.filter(
      (favorite) => favorite.toString() !== productId
    );

    await user.save();

    return res.status(200).json({ message: "Favorite removed successfully" });
  } catch (error) {
    console.error("Error removing favorite:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteAllFavorites = async (req, res) => {
  try {
    const { userId } = req.user;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is missing in the request" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.favorites = [];

    await user.save();

    return res
      .status(200)
      .json({ message: "All favorites cleared successfully" });
  } catch (error) {
    console.error("Error clearing favorites:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
