import db from "../db/knex.js";

export async function getStemDetails(filters: { zone?: string; executive?: string }) {
  let query = db("schools")
    .join("stem_school_details", "stem_school_details.school_id", "schools.id")
    .join("programmes", "programmes.id", "schools.programme_id")
    .leftJoin("zones", "zones.id", "schools.zone_id")
    .leftJoin("executives", "executives.id", "schools.executive_id")
    .where("programmes.code", "STEM")
    .select(
      "schools.id",
      "schools.name as school_name",
      "schools.city",
      "schools.school_code",
      "zones.name as zone_name",
      "executives.name as executive_name",
      "stem_school_details.mou_signed",
      "stem_school_details.collaboration_year",
      "stem_school_details.mou_signed_year",
      "stem_school_details.rapport_status",
      "stem_school_details.started_sessions",
      "stem_school_details.trainer_name",
      "stem_school_details.trainer_login_created",
      "stem_school_details.adoption_created",
      "stem_school_details.trainer_dashboard",
      "stem_school_details.notes",
      "stem_school_details.source_sheet"
    )
    .orderBy("zones.name")
    .orderBy("schools.name");

  if (filters.zone) query = query.where("zones.name", filters.zone);
  if (filters.executive) query = query.where("executives.name", filters.executive);

  const schools = await query;

  const summary = {
    total_schools: schools.length,
    mou_signed_count: schools.filter((s: any) => s.mou_signed).length,
    sessions_started_count: schools.filter((s: any) => s.started_sessions).length,
    adoption_count: schools.filter((s: any) => s.adoption_created).length,
  };

  return { schools, summary };
}
