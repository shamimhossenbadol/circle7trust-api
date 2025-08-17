import { Request, Response } from "express";
const getInfo = async (_req: Request, res: Response) => {
  res.status(200).send({
    message: "Users route is working",
  });
};
export default getInfo;
