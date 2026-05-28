import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as comparisonService from "../services/comparison.js";
import * as academicYearsService from "../services/academic-years.js";

const querySchema = z.object({
  year1: z.string(),
  year2: z.string(),
});

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const query = querySchema.parse(req.query);

    const year1Row = await academicYearsService.getAcademicYearByLabel(query.year1);
    const year2Row = await academicYearsService.getAcademicYearByLabel(query.year2);

    if (!year1Row || !year2Row) {
      res.status(404).json({ error: "One or both academic years not found" });
      return;
    }

    const comparison = await comparisonService.getComparison(
      year1Row.id,
      year2Row.id,
      year1Row.label,
      year2Row.label
    );
    res.json(comparison);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}
