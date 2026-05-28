import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as documentationService from "../services/documentation.js";
import * as academicYearsService from "../services/academic-years.js";

const querySchema = z.object({
  year: z.string().optional(),
});

const updateBodySchema = z.object({
  document_name: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  sub_category: z.string().nullable().optional(),
  level: z.string().nullable().optional(),
  owner: z.string().nullable().optional(),
  is_available: z.boolean().optional(),
  link: z.string().nullable().optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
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

    const docs = await documentationService.getDocumentation(yearRow.id);
    res.json({ academic_year: yearRow.label, ...docs });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}

export async function coverage(req: Request, res: Response, next: NextFunction) {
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

    const stats = await documentationService.getDocCoverage(yearRow.id);
    res.json({ academic_year: yearRow.label, ...stats });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const body = updateBodySchema.parse(req.body);
    await documentationService.updateDocItem(id, body);
    res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid body", details: err.errors });
      return;
    }
    next(err);
  }
}
