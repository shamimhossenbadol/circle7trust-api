import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import status from "http-status";
import prismaClient from "../utils/prismaClient";
import bcrypt from "bcryptjs";
import ApiError from "../utils/api-error";
import nodemailer from "nodemailer";
import jsonwebtoken from "jsonwebtoken";
import { nanoid } from "nanoid";

const signUpCtrl = async (req: Request, res: Response) => {
  const { confirmPassword, ...userData } = req.body;
  userData.password = await bcrypt.hash(userData.password, 10);
  if (req.file) {
    const filePath = path.join(__dirname, "../uploads", req.file.filename);
    if (fs.existsSync(filePath)) {
      userData.profilePicture = "uploads/" + req.file.filename;
    }
  }
  const user = await prismaClient.user.create({ data: userData });
  res.status(status.CREATED).send({
    success: true,
    message: "User created successfully",
    user: user,
  });
};

const signInCtrl = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prismaClient.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(status.NOT_FOUND, "User not found");
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new ApiError(status.UNAUTHORIZED, "Wrong password");

  if (!process.env.JWT_SECRET) {
    throw new ApiError(
      status.INTERNAL_SERVER_ERROR,
      "JWT secret not configured",
    );
  }
  const accessToken = jsonwebtoken.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "10m", issuer: "circle7trust" },
  );
  const refreshToken = nanoid();
  await prismaClient.sessions.create({
    data:{
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 3600000*30),
    }
  });
  
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 3600000,
  });
  res.status(status.OK).json({
    success: true,
    message: "User signed in successfully",
    token: accessToken,
    refreshToken: refreshToken,
  });
};

const forgetPasswordCtrl = async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await prismaClient.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(status.NOT_FOUND, "User not found");
  const token = Math.floor(100000 + Math.random() * 900000).toString();
  await prismaClient.user.update({
    where: { email },
    data: {
      resetToken: token,
      resetTokenExpiry: new Date(Date.now() + 3600000),
    },
  });
  const transforter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  await transforter.sendMail({
    from: process.env.EMAIL,
    to: email,
    subject: "Reset Password Request",
    html: `A password reset request has been made for your account. Use the following code to reset your password: <strong>${token}</strong>. The code is valid for 1 hour.`,
  });
  res.status(status.OK).json({
    success: true,
    message: "Reset password email sent successfully",
  });
};

const resetPasswordCtrl = async (req: Request, res: Response) => {
  const { email, resetToken, newPassword } = req.body;
  const user = await prismaClient.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(status.NOT_FOUND, "User not found");
  if (!user.resetToken || !user.resetTokenExpiry) {
    throw new ApiError(
      status.BAD_REQUEST,
      "No reset token found for this user",
    );
  }
  if (user.resetToken !== resetToken || user.resetTokenExpiry < new Date()) {
    throw new ApiError(status.UNAUTHORIZED, "Invalid or expired token");
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prismaClient.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null,
    },
  });
  res.status(status.OK).json({
    success: true,
    message: "Password reset successfully",
  });
};

const refreshTokenCtrl = async (req: Request, res: Response) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  if (!refreshToken)
    throw new ApiError(status.UNAUTHORIZED, "No refresh token provided");
  if (!process.env.JWT_SECRET) {
    throw new ApiError(
      status.INTERNAL_SERVER_ERROR,
      "JWT secret not configured",
    );
  }
  const session = await prismaClient.sessions.findUnique({
    where: { token: refreshToken },
  });
  if (!session || session.expiresAt < new Date()) {
    throw new ApiError(status.UNAUTHORIZED, "Invalid or expired refresh token");
  }
  if(!session.token === refreshToken || !session.isActive){
    throw new ApiError(status.UNAUTHORIZED, "Invalid refresh token");
  }
  const accessToken = jsonwebtoken.sign(
    { userId: session.userId },
    process.env.JWT_SECRET,
    { expiresIn: "10m", issuer: "circle7trust" },
  );
  res.status(status.OK).json({
    success: true,
    message: "Access token refreshed successfully",
    token: accessToken,
  });
};

const clearSessionCtrl = async (req: Request, res: Response) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  if (!refreshToken){
    throw new ApiError(status.UNAUTHORIZED, "No refresh token provided");}
  const session = await prismaClient.sessions.findUnique({
    where: { token: refreshToken },
  });
  if (!session || session.expiresAt < new Date() || !session.isActive) {
    throw new ApiError(status.UNAUTHORIZED, "Invalid or expired refresh token");
  }
  await prismaClient.sessions.updateMany({
    where: { token: refreshToken },
    data: { isActive: false,
    revokedAt: new Date() },
  });
  res.clearCookie("refreshToken");
  res.status(status.OK).json({
    success: true,
    message: "Logged out successfully",
  });
};

export default {
  signUp: signUpCtrl,
  signIn: signInCtrl,
  forgetPassword: forgetPasswordCtrl,
  resetPassword: resetPasswordCtrl,
  refreshToken: refreshTokenCtrl,
  clearSession: clearSessionCtrl,
};
