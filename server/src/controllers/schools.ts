import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as schoolsService from "../services/schools.js";
import * as academicYearsService from "../services/academic-years.js";

const listQuerySchema = z.object({
  year: z.string().optional(),
  zone: z.string().optional(),
  executive: z.string().optional(),
  programme: z.string().optional(),
});

const updateBodySchema = z.object({
  name: z.string().min(1).optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  board: z.string().nullable().optional(),
  school_code: z.string().nullable().optional(),
  student_count: z.number().int().min(0).optional(),
});

const stateDistQuerySchema = z.object({
  year: z.string().optional(),
  programme: z.string().optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listQuerySchema.parse(req.query);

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

    const schools = await schoolsService.getSchools({
      academicYearId: yearRow.id,
      zone: query.zone,
      executiveName: query.executive,
      programme: query.programme,
    });

    res.json({ academic_year: yearRow.label, schools });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    next(err);
  }
}

export async function stateDistribution(req: Request, res: Response, next: NextFunction) {
  try {
    const query = stateDistQuerySchema.parse(req.query);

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

    const distribution = await schoolsService.getStateDistribution(yearRow.id, query.programme);
    res.json({ academic_year: yearRow.label, distribution });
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
    const { student_count, ...schoolFields } = body;
    if (Object.keys(schoolFields).length > 0) {
      await schoolsService.updateSchool(id, schoolFields);
    }
    if (student_count !== undefined) {
      await schoolsService.updateEnrollment(id, student_count);
    }
    res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid body", details: err.errors });
      return;
    }
    next(err);
  }
}
