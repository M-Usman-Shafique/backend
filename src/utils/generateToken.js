import jwt from "jsonwebtoken";

export const generateToken = (res, userId, email, role) => {
  const token = jwt.sign({ userId, email, role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: process.env.NODE_ENV !== "development" ? "None" : "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};
