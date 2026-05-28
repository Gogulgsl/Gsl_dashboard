import db from "../db/knex.js";

export async function getTeams(academicYearId: number) {
  return db("ylp_teams")
    .leftJoin("team_recordings", function () {
      this.on("team_recordings.team_id", "=", "ylp_teams.id").andOn(
        "team_recordings.academic_year_id",
        "=",
        db.raw("?", [academicYearId])
      );
    })
    .select(
      "ylp_teams.id",
      "ylp_teams.name",
      "team_recordings.recording_url"
    )
    .orderBy("ylp_teams.name", "asc");
}

export async function updateTeam(id: number, name: string) {
  return db("ylp_teams").where({ id }).update({ name });
}

export async function updateRecordingUrl(teamId: number, url: string | null) {
  return db("team_recordings").where({ team_id: teamId }).update({ recording_url: url });
}
