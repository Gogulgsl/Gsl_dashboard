import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as stemService from "../services/stem.js";

const querySchema = z.object({
  zone: z.string().optional(),
  executive: z.string().optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = querySchema.parse(req.query);
    const result = await stemService.getStemDetails({
      zone: query.zone,
      executive: query.executive,
    });
    res.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}
