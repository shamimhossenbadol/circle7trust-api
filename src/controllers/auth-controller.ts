import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import status from "http-status";

const signUp = async (req: Request, res: Response) => {
  let message = "Sign up route is working";
  if (req.file) {
    const filePath = path.join(__dirname, "../uploads", req.file.filename);
    const dbPath = `/uploads/${req.file.filename}`;
    if (fs.existsSync(filePath)) {
      message += `, Profile picture uploaded at ${dbPath}`;
    }
  } else {
    message += ", No profile picture uploaded";
  }
  return res.status(status.BAD_REQUEST).json({
    success: false,
    message: message,
  });
};
const signIn = async (req: Request, res: Response) => {
  res.status(200).send({
    message: "Sign in route is working",
  });
};
export default { signUp, signIn };
