// src/controllers/auth.js
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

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
    res.cookie("token", token, {
      httpOnly: true, // Prevents client-side JS from accessing the cookie
      sameSite: "strict", // Prevents CSRF attacks
    });
    // res.redirect("/login");
    return res.status(201).send("User registered successfully");
  } catch (error) {
    return res
      .status(500)
      .send(`An error occurred during registration: ${error.message}`);
  }
};

export const login = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (role === "CUSTOMER") {
      // Find customer by email
      let user = await User.findOne({ email, role: "CUSTOMER" });
      if (!user) return res.status(400).send("User not found");

      // Validate the password using the Mongoose password validation method
      const isValidPassword = await user.isPasswordValid(password);
      if (!isValidPassword) {
        return res.status(401).send("Invalid login credentials");
      }

      // Generate JWT with user role
      let token = jwt.sign(
        { email: user.email, userId: user._id, role: user.role },
        process.env.JWT_SECRET
      );

      // Set the token as an HTTP-only cookie
      res.cookie("token", token, {
        httpOnly: true,
        sameSite: "strict",
      });
      return res.status(200).send("Login successful as Customer");
    } else if (role === "ADMIN") {
      // Handle admin login by checking against .env credentials
      if (
        email === process.env.ADMIN_EMAIL &&
        password === process.env.ADMIN_SECRET
      ) {
        // Generate JWT for admin
        let token = jwt.sign(
          { email: process.env.ADMIN_EMAIL, role: "ADMIN" },
          process.env.JWT_SECRET
        );

        // Set JWT cookie for admin
        res.cookie("token", token, {
          httpOnly: true,
          sameSite: "strict",
        });
        return res.status(200).send("Login successful as Admin");
      } else {
        return res.status(401).send("Invalid admin credentials");
      }
    } else {
      return res.status(400).send("Invalid role selection");
    }
  } catch (error) {
    return res
      .status(500)
      .send(`An error occurred during login: ${error.message}`);
  }
};

export const logout = (req, res) => {
  res.cookie("token", "", { maxAge: 0 });
  // res.redirect("/login");
  return res.status(200).send("Logout successful");
};
