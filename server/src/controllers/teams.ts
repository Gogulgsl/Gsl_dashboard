import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as teamsService from "../services/teams.js";
import * as academicYearsService from "../services/academic-years.js";

const querySchema = z.object({
  year: z.string().optional(),
});

const updateBodySchema = z.object({
  name: z.string().min(1).optional(),
  recording_url: z.string().nullable().optional(),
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

    const teams = await teamsService.getTeams(yearRow.id);
    res.json({ academic_year: yearRow.label, teams });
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
    if (body.name !== undefined) {
      await teamsService.updateTeam(id, body.name);
    }
    if (body.recording_url !== undefined) {
      await teamsService.updateRecordingUrl(id, body.recording_url);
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
