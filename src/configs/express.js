// src/configs/express.js
import dotenv from "dotenv";
import express from "express";
import connectDB from "./mongodb.js";
import cors from "cors";
import cookieParser from "cookie-parser";

dotenv.config();
const app = express();
const port = process.env.PORT;

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Middleware to parse JSON otherwise the req.body will be undefined:
app.use(express.json());
app.use(cookieParser());

connectDB()
  .then(async () => {
    app.listen(port, () => {
      console.warn(`Server is running at port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
  });

export { app };
