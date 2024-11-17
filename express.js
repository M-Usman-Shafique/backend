// express.js
import dotenv from "dotenv";
import express from "express";
import connectDB from "./src/configs/mongodb.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./src/routes/router.js";
import { webhook } from "./src/controllers/stripe/webhook.js";

dotenv.config();
const app = express();
const port = process.env.PORT;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.post("/webhook", express.raw({ type: "application/json" }), webhook);

app.use(express.json());
app.use(cookieParser());

app.use("/api", routes);

connectDB()
  .then(async () => {
    app.listen(port, () => {
      console.warn(`Server is running at port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });

export { app };
