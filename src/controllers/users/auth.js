// src/controllers/auth.js
import jwt from "jsonwebtoken";
import { User } from "../../models/User.js";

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
      role: "CUSTOMER",
    });

    // Generate JWT for the customer
    let token = jwt.sign(
      { email: user.email, userId: user._id, role: user.role },
      process.env.JWT_SECRET
    );

    // Send JWT as a cookie
    res.cookie("token", token);
    return res.status(201).json({
      message: "Account registered successfully",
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
    // Validate role
    if (!["CUSTOMER", "ADMIN"].includes(role)) {
      return res.status(400).send("Invalid role selection");
    }

    // Find user by email and role
    const user = await User.findOne({ email, role });
    if (!user) {
      return res.status(400).send(`User with ${role} role not found`);
    }

    // Validate password
    const isValidPassword = await user.isPasswordValid(password);
    if (!isValidPassword) {
      return res.status(401).send("Invalid login credentials");
    }

    // Generate & set JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Send user details and token in the response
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
  const vcid = req.cookies._vcid;
  const jwt = req.cookies.token;
  const token = jwt || vcid;

  console.log("vcid:", vcid);
  console.log("jwt:", jwt);
  console.log("token:", token);

  if (!token) {
    console.log("No token provided");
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
  res.cookie("token", "", { maxAge: 0 });
  res.clearCookie("token");
  return res.status(200).json({ message: "Logout successful" });
};
