import multer from "multer";
import { Request } from "express";
import { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
      const randomNumber = Math.floor(100000 + Math.random() * 900000);
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${randomNumber}${ext}`);
    },
  }),
  fileFilter: function (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
  ) {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and JPG are allowed."));
    }
  },
  limits: { fileSize: 1 * 1024 * 1024 },
});

export default upload;
