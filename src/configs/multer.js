// src/configs/multer.js
import multer from "multer";
import fs from "fs";
import path from "path";

// Define the destination folder
const uploadDir = path.join("public", "uploads");

// Check if the folder exists; if not, create it
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("folder created successfully!")
}

const storage = multer.diskStorage({
    destination: uploadDir,
    filename: function (req, file, cb) {
      console.log("Processing file:", file.originalname); 
      cb(null, `${Date.now()}-${file.originalname}`);
    },
  });
  
  export const upload = multer({ storage });