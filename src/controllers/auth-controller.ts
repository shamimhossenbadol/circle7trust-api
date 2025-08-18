import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import status from "http-status";

const signUp = async (req: Request, res: Response) => {
  if (req.file) {
    const filePath = path.join(__dirname, "../uploads", req.file.filename);
    if (fs.existsSync(filePath)) {
      const path = "uploads/" + req.file.filename;
      return res.status(status.CREATED).send({
        message: "Sign up route is working",
        profileImage: path,
      });
    }
  }
};

const signIn = async (req: Request, res: Response) => {
  res.status(200).send({
    message: "Sign in route is working",
  });
};
export default { signUp, signIn };
