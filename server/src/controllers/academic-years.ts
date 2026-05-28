import { Request, Response, NextFunction } from "express";
import * as academicYearsService from "../services/academic-years.js";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const years = await academicYearsService.getAllAcademicYears();
    res.json(years);
  } catch (err) {
    next(err);
  }
}
