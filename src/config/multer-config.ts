import multer from "multer";
import { Request } from "express";
import { FileFilterCallback } from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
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
