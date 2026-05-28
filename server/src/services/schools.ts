import db from "../db/knex.js";

export interface SchoolFilters {
  academicYearId: number;
  zone?: string;
  executiveName?: string;
  programme?: string;
}

export async function getSchools(filters: SchoolFilters) {
  let query = db("schools")
    .leftJoin("enrollments", function () {
      this.on("enrollments.school_id", "=", "schools.id").andOn(
        "enrollments.academic_year_id",
        "=",
        db.raw("?", [filters.academicYearId])
      );
    })
    .leftJoin("zones", "zones.id", "schools.zone_id")
    .leftJoin("executives", "executives.id", "schools.executive_id")
    .leftJoin("programmes", "programmes.id", "schools.programme_id")
    .select(
      "schools.id",
      "schools.name",
      "schools.city",
      "schools.state",
      "schools.board",
      "schools.school_code",
      "zones.name as zone_name",
      "executives.name as executive_name",
      "programmes.name as programme_name",
      db.raw("COALESCE(enrollments.student_count, 0) as student_count")
    );

  if (filters.programme) {
    query = query.where("programmes.code", filters.programme);
  }

  if (filters.zone) {
    query = query.where("zones.name", filters.zone);
  }

  if (filters.executiveName) {
    query = query.where("executives.name", filters.executiveName);
  }

  return query.orderBy("schools.name", "asc");
}

export async function updateSchool(id: number, fields: Record<string, unknown>) {
  return db("schools").where({ id }).update(fields);
}

export async function updateEnrollment(id: number, studentCount: number) {
  return db("enrollments").where({ school_id: id }).update({ student_count: studentCount });
}

export async function getStateDistribution(academicYearId: number, programme?: string) {
  let query = db("schools")
    .leftJoin("enrollments", function () {
      this.on("enrollments.school_id", "=", "schools.id").andOn(
        "enrollments.academic_year_id",
        "=",
        db.raw("?", [academicYearId])
      );
    })
    .whereNotNull("schools.state");

  if (programme) {
    query = query
      .join("programmes", "programmes.id", "schools.programme_id")
      .where("programmes.code", programme);
  }

  return query
    .groupBy("schools.state")
    .select("schools.state", db.raw("COUNT(schools.id)::int as count"))
    .orderBy("count", "desc");
}
