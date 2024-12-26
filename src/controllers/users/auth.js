// src/controllers/auth.js
import jwt from "jsonwebtoken";
import { User } from "../../models/User.js";
import { generateToken } from "../../utils/generateToken.js";

export const register = async (req, res) => {
  let { username, email, password } = req.body;

  let existingUser = await User.findOne({ email });
  if (existingUser) return res.status(409).send("User already exists");

  try {
    // Password hashing happens automatically due to Mongoose pre-save middleware
    let user = await User.create({
      username,
      email,
      password,
      role: "Customer",
    });

    const token = generateToken(res, user._id, user.email, user.role);

    return res.status(201).json({
      message: "Account created successfully",
      token: token,
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .send(`An error occurred during registration: ${error.message}`);
  }
};

export const login = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (!["Customer", "Admin"].includes(role)) {
      return res.status(400).send("Invalid role selection.");
    }

    const user = await User.findOne({ email, role });
    if (!user) {
      return res
        .status(400)
        .send(`User not found. Please select correct role.`);
    }

    const isValidPassword = await user.isPasswordValid(password);
    if (!isValidPassword) {
      return res.status(401).send("Incorrect email or password.");
    }

    const token = generateToken(res, user._id, user.email, user.role);

    return res.status(200).json({
      message: `Successfully logged in as ${user.role.toLowerCase()}`,
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
      token: token,
    });
  } catch (error) {
    return res
      .status(500)
      .send(`An error occurred during login: ${error.message}`);
  }
};

export const validateJWT = async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).send("No token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log(decoded);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).send("User not found");
    }

    return res.status(200).json({
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    return res.status(401).send("Invalid or expired token");
  }
};

export const logout = (req, res) => {
  // res.cookie("token", "", { maxAge: 0 });
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: process.env.NODE_ENV !== "development" ? "None" : "strict",
  });
  return res.status(200).json({ message: "Logout successful" });
};
