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

// export const login = async (req, res) => {
//   const { email, password, role } = req.body;

//   try {
//     let user;

//     // Handle customer login
//     if (role === "CUSTOMER") {
//       user = await User.findOne({ email, role: "CUSTOMER" });
//       if (!user) return res.status(400).send("User not found");

//       const isValidPassword = await user.isPasswordValid(password);
//       if (!isValidPassword) {
//         return res.status(401).send("Invalid login credentials");
//       }
//     }
//     // Handle admin login
//     else if (role === "ADMIN") {
//       user = await User.findOne({ email, role: "ADMIN" });
//       if (!user) return res.status(400).send("Admin not found");

//       const isValidPassword = await user.isPasswordValid(password);
//       if (!isValidPassword) {
//         return res.status(401).send("Invalid admin credentials");
//       }
//     } else {
//       return res.status(400).send("Invalid role selection");
//     }

//     // Generate JWT token
//     const token = jwt.sign(
//       { userId: user._id, email: user.email, role: user.role },
//       process.env.JWT_SECRET
//     );

//     // Set the token as an HTTP-only cookie
//     res.cookie("token", token, {
//       httpOnly: false,
//       sameSite: "None",
//       maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
//     });

//     // Send user details and token in the response
//     return res.status(200).json({
//       message: `Successfully logged in as ${user.role.toLowerCase()}`,
//       user: {
//         userId: user._id,
//         username: user.username,
//         email: user.email,
//         role: user.role,
//         avatar: user.avatar,
//       },
//       token: token,
//     });
//   } catch (error) {
//     return res
//       .status(500)
//       .send(`An error occurred during login: ${error.message}`);
//   }
// };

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
      process.env.JWT_SECRET
    );

    res.cookie("token", token, {
      httpOnly: false,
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


export const logout = (req, res) => {
  res.cookie("token", "", { maxAge: 0 });
  return res.status(200).json({ message: "Logout successful" });
};
