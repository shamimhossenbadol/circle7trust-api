import { Request, Response, NextFunction } from "express";
import { ZodObject } from "zod";

const validateSchema =
  (schema: ZodObject<any, any>) =>
    async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
      const validate = await schema.safeParseAsync({
        body: req.body,
        params: req.params,
        headers: req.headers,
        cookies: req.cookies,
      });
      if (validate.success) next();
      else next(validate.error);
    };

export default validateSchema;
