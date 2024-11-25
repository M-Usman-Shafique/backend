// index.js
import dotenv from "dotenv";
import express from "express";
import connectDB from "./src/configs/mongodb.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./src/routes/router.js";

dotenv.config();
const app = express();
const port = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use((req, res, next) => {
  if (req.originalUrl === "/api/orders/webhook") {
    next();
  } else {
    express.json()(req, res, next);
  }
});
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).send(`Express server is listening at port ${port}`);
});
app.use("/api", routes);

connectDB()
  .then(async () => {
    app.listen(port, () => {
      console.warn(`Server is listening at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });
