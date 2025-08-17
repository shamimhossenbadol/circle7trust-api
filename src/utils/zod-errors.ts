import { ZodError } from "zod";

const handleZodError = (error: ZodError) => {
  const errors = error.issues.map((issue) => {
    return {
      path: issue.path[issue.path.length - 1],
      mesage: issue.message,
    };
  });
  return {
    errorMessages: errors,
  };
};
export default handleZodError;
