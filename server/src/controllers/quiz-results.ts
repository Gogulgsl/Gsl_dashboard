import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as quizResultsService from "../services/quiz-results.js";
import * as academicYearsService from "../services/academic-years.js";

const querySchema = z.object({
  year: z.string().optional(),
});

const updateBodySchema = z.object({
  level: z.number().int().optional(),
  mode: z.enum(["Offline", "Online"]).optional(),
  grade: z.number().int().min(1).max(12).optional(),
  avg_score: z.number().min(0).optional(),
  max_score: z.number().int().min(1).optional(),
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

    const results = await quizResultsService.getQuizResults(yearRow.id);
    res.json({ academic_year: yearRow.label, quiz_results: results });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}

export async function listFlat(req: Request, res: Response, next: NextFunction) {
  try {
    const query = querySchema.parse(req.query);
    let yearRow;
    if (query.year) {
      yearRow = await academicYearsService.getAcademicYearByLabel(query.year);
    } else {
      yearRow = await academicYearsService.getCurrentAcademicYear();
    }
    if (!yearRow) { res.status(404).json({ error: "Academic year not found" }); return; }
    const results = await quizResultsService.getQuizResultsFlat(yearRow.id);
    res.json({ academic_year: yearRow.label, quiz_results: results });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const body = updateBodySchema.parse(req.body);
    await quizResultsService.updateQuizResult(id, body);
    res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid body", details: err.errors });
      return;
    }
    next(err);
  }
}
