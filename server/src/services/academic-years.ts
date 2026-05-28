import db from "../db/knex.js";

export async function getAllAcademicYears() {
  return db("academic_years").orderBy("sort_order", "asc");
}

export async function getAcademicYearByLabel(label: string) {
  return db("academic_years").where({ label }).first();
}

export async function getCurrentAcademicYear() {
  return db("academic_years").where({ is_current: true }).first();
}
