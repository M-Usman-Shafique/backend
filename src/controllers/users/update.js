import { User } from "../../models/User.js";
import { uploadImagesToCloudinary } from "../../utils/utils.js";

export const updateUser = async (req, res) => {
  try {
    const { username, email } = req.body;

    const avatar = req.files ? req.files.avatar : null;

    if (!username && !email && !avatar) {
      return res.status(400).json({ message: "Please provide data to update." });
    }

    // Upload avatar to Cloudinary if provided
    let avatarUrl = "";
    if (avatar) {
      const uploadedImages = await uploadImagesToCloudinary([avatar]);
      avatarUrl = uploadedImages[0].url;
    }

    // Find the user by their ID
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Update user data
    user.username = username || user.username;
    user.email = email || user.email;
    user.avatar = avatarUrl || user.avatar;

    await user.save();

    return res.status(200).json({
      message: "User info updated successfully.",
      user: {
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error updating user info:", error);
    return res.status(500).json({ message: "Server error, please try again later." });
  }
};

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

  const avatar = req.files ? req.files.avatar : null;

  if (!userId || !avatar) {
    return res.status(400).send("Missing userId or file for avatar upload");
  }

  try {
    const uploadedImages = await uploadImagesToCloudinary([avatar]);
    if (!uploadedImages.length) {
      return res.status(500).send("Failed to upload avatar to Cloudinary");
    }

    const avatarUrl = uploadedImages[0].url;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { avatar: avatarUrl } },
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
