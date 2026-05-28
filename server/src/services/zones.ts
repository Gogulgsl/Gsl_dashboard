import db from "../db/knex.js";

export async function getZoneSummary(academicYearId: number, programme?: string) {
  const zones = await db("zones")
    .select("zones.id", "zones.name")
    .orderBy("zones.name");

  const results = [];

  for (const zone of zones) {
    let statsQuery = db("schools")
      .leftJoin("enrollments", function () {
        this.on("enrollments.school_id", "=", "schools.id").andOn(
          "enrollments.academic_year_id",
          "=",
          db.raw("?", [academicYearId])
        );
      })
      .where("schools.zone_id", zone.id);

    if (programme) {
      statsQuery = statsQuery
        .join("programmes", "programmes.id", "schools.programme_id")
        .where("programmes.code", programme);
    }

    const stats = await statsQuery
      .select(
        db.raw("COUNT(DISTINCT schools.id)::int as school_count"),
        db.raw("COALESCE(SUM(enrollments.student_count), 0)::int as student_count")
      )
      .first();

    const executives = await db("executive_zones")
      .join("executives", "executives.id", "executive_zones.executive_id")
      .where("executive_zones.zone_id", zone.id)
      .pluck("executives.name");

    const schoolCount = stats?.school_count ?? 0;
    if (schoolCount === 0 && programme) continue;

    results.push({
      zone_name: zone.name,
      school_count: schoolCount,
      student_count: stats?.student_count ?? 0,
      executives,
    });
  }

  return results;
}
