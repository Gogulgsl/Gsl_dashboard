import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as overviewService from "../services/overview.js";
import * as academicYearsService from "../services/academic-years.js";

const querySchema = z.object({
  year: z.string().optional(),
  programme: z.string().optional(),
});

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const query = querySchema.parse(req.query);

    let yearRow;
    if (query.year) {
      yearRow = await academicYearsService.getAcademicYearByLabel(query.year);
    } else {
      yearRow = await academicYearsService.getCurrentAcademicYear();
    }

    if (!yearRow) {
      res.status(404).json({ error: "Academic year not found" });
      return;
    }

    const stats = await overviewService.getOverviewStats(yearRow.id, query.programme);
    res.json({ academic_year: yearRow.label, ...stats });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}
