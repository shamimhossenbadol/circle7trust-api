import z from "zod";

const validateSignUp = z.object({
  body: z
    .strictObject({
      name: z
        .string("Name is required")
        .trim()
        .max(30, { message: "Name must be less than 30 characters" }),
      email: z.email("Invalid email format").toLowerCase(),
      password: z
        .string("Password is required")
        .min(8, "Password must be at least 8 characters long"),
      confirmPassword: z.string("Confirm password is required"),
      number: z.string("Number is required").length(11, {
        message: "Phone number must be exactly 10 digits",
      }),
      userNid: z.string("Nid number is required").length(10, {
        message: "User NID must be exactly 10 characters",
      }),
      nomineeName: z
        .string()
        .trim()
        .max(30, {
          message: "Nominee name must be less than 30 characters",
        })
        .optional(),
      nomineeNid: z
        .string()
        .length(10, {
          message: "Nominee NID must be exactly 10 characters",
        })
        .optional(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

const validateSignIn = z.object({
  body: z.strictObject({
    email: z.email("Invalid email format"),
    password: z
      .string("Password is required")
      .min(8, "Password must be at least 8 characters long"),
    ip: z.string().optional(),
    device: z.string().optional(),
    userAgent: z.string().optional(),
  }),
});

const validateForgetPassword = z.object({
  body: z.strictObject({
    email: z.email("Invalid email format"),
  }),
});
const validateResetPassword = z.object({
  body: z
    .strictObject({
      email: z.email("Invalid email format"),
      newPassword: z
        .string("New password is required")
        .min(8, "New password must be at least 8 characters long"),
      confirmNewPassword: z.string("Confirm new password is required"),
      resetToken: z.string("Reset token is required"),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: "Passwords do not match",
    }),
});

const validateRefreshToken = z.object({
  body: z.strictObject({
    refreshToken: z.string("Refresh token is required"),
  }),
});

const validateClearSession = z.object({
  body: z.strictObject({
    refreshToken: z.string("Refresh token is required"),
  }),
});

export default {
  signUp: validateSignUp,
  signIn: validateSignIn,
  forgetPassword: validateForgetPassword,
  resetPassword: validateResetPassword,
  refreshToken: validateRefreshToken,
  clearSession: validateClearSession,
};
