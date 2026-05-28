import db from "../db/knex.js";

export async function getOverviewStats(academicYearId: number, programme?: string) {
  if (programme === 'STEM') {
    return getStemOverview();
  }

  // YP or all — original logic scoped to YP programme
  let schoolQuery = db("enrollments")
    .where({ academic_year_id: academicYearId })
    .join("schools", "schools.id", "enrollments.school_id");

  if (programme) {
    schoolQuery = schoolQuery
      .join("programmes", "programmes.id", "schools.programme_id")
      .where("programmes.code", programme);
  }

  const schoolStats = await schoolQuery
    .select(
      db.raw("COUNT(DISTINCT schools.id) as total_schools"),
      db.raw("COALESCE(SUM(enrollments.student_count), 0) as total_students"),
      db.raw("COUNT(DISTINCT schools.state) FILTER (WHERE schools.state IS NOT NULL) as total_states")
    )
    .first();

  const zoneCount = await db("zones").count("id as count").first();
  const executiveCount = await db("executives").count("id as count").first();

  const docStats = await db("documentation_items")
    .where({ academic_year_id: academicYearId })
    .select(
      db.raw("COUNT(*) as total"),
      db.raw("COUNT(*) FILTER (WHERE is_available = true) as available")
    )
    .first();

  const totalDocs = Number(docStats?.total ?? 0);
  const availableDocs = Number(docStats?.available ?? 0);
  const docCoveragePct = totalDocs > 0 ? Math.round((availableDocs / totalDocs) * 100) : 0;

  const quizSchools = await db("quiz_participation")
    .where({ academic_year_id: academicYearId })
    .countDistinct("school_id as count")
    .first();

  const ylpTeams = await db("team_recordings")
    .where({ academic_year_id: academicYearId })
    .countDistinct("team_id as count")
    .first();

  return {
    total_schools: Number(schoolStats?.total_schools ?? 0),
    total_students: Number(schoolStats?.total_students ?? 0),
    total_states: Number(schoolStats?.total_states ?? 0),
    total_zones: Number(zoneCount?.count ?? 0),
    total_executives: Number(executiveCount?.count ?? 0),
    doc_coverage_pct: docCoveragePct,
    quiz_schools: Number(quizSchools?.count ?? 0),
    ylp_teams: Number(ylpTeams?.count ?? 0),
  };
}

async function getStemOverview() {
  const stemProg = await db("programmes").where({ code: "STEM" }).first("id");
  if (!stemProg) {
    return { total_schools: 0, total_students: 0, total_states: 0, total_zones: 0, total_executives: 0, doc_coverage_pct: 0, quiz_schools: 0, ylp_teams: 0, mou_signed_count: 0, sessions_started_count: 0, adoption_count: 0 };
  }

  const stats = await db("schools")
    .where({ programme_id: stemProg.id })
    .leftJoin("stem_school_details", "stem_school_details.school_id", "schools.id")
    .select(
      db.raw("COUNT(DISTINCT schools.id)::int as total_schools"),
      db.raw("COUNT(DISTINCT schools.zone_id)::int as total_zones"),
      db.raw("COUNT(DISTINCT schools.executive_id) FILTER (WHERE schools.executive_id IS NOT NULL)::int as total_executives"),
      db.raw("COUNT(*) FILTER (WHERE stem_school_details.mou_signed = true)::int as mou_signed_count"),
      db.raw("COUNT(*) FILTER (WHERE stem_school_details.started_sessions = true)::int as sessions_started_count"),
      db.raw("COUNT(*) FILTER (WHERE stem_school_details.adoption_created = true)::int as adoption_count"),
    )
    .first();

  return {
    total_schools: stats?.total_schools ?? 0,
    total_students: 0,
    total_states: 0,
    total_zones: stats?.total_zones ?? 0,
    total_executives: stats?.total_executives ?? 0,
    doc_coverage_pct: 0,
    quiz_schools: 0,
    ylp_teams: 0,
    mou_signed_count: stats?.mou_signed_count ?? 0,
    sessions_started_count: stats?.sessions_started_count ?? 0,
    adoption_count: stats?.adoption_count ?? 0,
  };
}
