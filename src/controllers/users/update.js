import cloudinary from "cloudinary";
import { User } from "../../models/User.js";
import { uploadImagesToCloudinary } from "../../utils/utils.js";

export const updateUsername = async (req, res) => {
  const { userId, newUsername } = req.body;

  if (!userId || !newUsername) {
    return res.status(400).send("Missing userId or newUsername");
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { username: newUsername } },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).send("User not found");
    }

    return res.status(200).json({
      message: "Username updated successfully",
      user: {
        userId: updatedUser._id,
        username: updatedUser.username,
      },
    });
  } catch (error) {
    return res.status(500).send(`Error updating username: ${error.message}`);
  }
};

export const updateEmail = async (req, res) => {
  const { userId, newEmail } = req.body;

  if (!userId || !newEmail) {
    return res.status(400).send("Missing userId or newEmail");
  }

  try {
    const existingUser = await User.findOne({ email: newEmail });
    if (existingUser) {
      return res.status(409).send("Email is already in use");
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { email: newEmail } },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).send("User not found");
    }

    return res.status(200).json({
      message: "Email updated successfully",
      user: {
        userId: updatedUser._id,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    return res.status(500).send(`Error updating email: ${error.message}`);
  }
};

export const updateAvatar = async (req, res) => {
  const { userId } = req.body;

  const avatar = req.file || null;

  if (!userId || !avatar) {
    return res.status(400).send("Missing userId or file for avatar upload");
  }

  try {
    const uploadedImages = await uploadImagesToCloudinary([avatar]);
    if (!uploadedImages.length) {
      return res.status(500).send("Failed to upload avatar to Cloudinary");
    }

    const { url, public_id } = uploadedImages[0];

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          avatar: {
            url,
            public_id,
          },
        },
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).send("User not found");
    }

    return res.status(200).json({
      message: "Avatar updated successfully",
      user: {
        userId: updatedUser._id,
        avatar: updatedUser.avatar,
      },
    });
  } catch (error) {
    return res.status(500).send(`Error updating avatar: ${error.message}`);
  }
};

export const deleteAvatar = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).send("User ID is required");
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send("User not found");
    }

    const { avatar } = user;

    if (!avatar || !avatar.public_id) {
      return res.status(400).send("No avatar found to delete");
    }

    // Delete avatar from Cloudinary
    const result = await cloudinary.uploader.destroy(avatar.public_id);
    if (result.result !== "ok") {
      return res.status(500).send("Failed to delete avatar from Cloudinary");
    }

    // Update user's avatar in MongoDB
    user.avatar = { url: "", public_id: "" };
    await user.save();

    return res.status(200).json({
      message: "Avatar deleted successfully",
      user: {
        userId: user._id,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error deleting avatar:", error);
    return res.status(500).send(`Error deleting avatar: ${error.message}`);
  }
};

