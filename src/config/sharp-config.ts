import { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import catchAsync from "../utils/catch-async";
import { nanoid } from "nanoid";

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const processImage = async (
  buffer: Buffer,
  height: number,
  width: number,
  fitType: String,
) => {
  const fileName = `${nanoid()}.jpeg`;
  const filePath = path.join(uploadsDir, fileName);
  await sharp(buffer)
    .resize(width, height, { fit: fitType as keyof sharp.FitEnum })
    .toFormat("jpeg")
    .jpeg({ quality: 80 })
    .toFile(filePath)
    .catch((error) => {
      throw new Error(`Image processing failed: ${error.message}`);
    });
  return { filePath, fileName };
};

const processSingleImage = (
  height: number,
  width: number,
  fitType: String = "cover",
) =>
  catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.file) return next();
    const { filePath, fileName } = await processImage(
      req.file.buffer,
      height,
      width,
      fitType,
    );
    req.file.path = filePath;
    req.file.filename = fileName;
    next();
  });

const processMultipleImages = (
  height: number,
  width: number,
  fitType: String = "cover",
) =>
  catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.files || !Array.isArray(req.files)) return next();
    const processedFiles = await Promise.all(
      req.files.map(async (file: Express.Multer.File) => {
        const { filePath, fileName } = await processImage(
          file.buffer,
          height,
          width,
          fitType,
        );
        return { ...file, path: filePath, filename: fileName };
      }),
    );
    req.files = processedFiles;
    next();
  });

export { processSingleImage, processMultipleImages };
