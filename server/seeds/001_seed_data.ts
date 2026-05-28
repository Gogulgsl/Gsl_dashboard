import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Delete in reverse dependency order
  await knex("team_recordings").del();
  await knex("ylp_teams").del();
  await knex("documentation_items").del();
  await knex("quiz_participation").del();
  await knex("quiz_results").del();
  await knex("enrollments").del();
  await knex("schools").del();
  await knex("executive_zones").del();
  await knex("executives").del();
  await knex("zones").del();
  await knex("academic_years").del();

  // ─── Academic Years ───
  const [ay2324] = await knex("academic_years")
    .insert({ label: "2023-24", is_current: false, sort_order: 1 })
    .returning("id");
  const [ay2425] = await knex("academic_years")
    .insert({ label: "2024-25", is_current: false, sort_order: 2 })
    .returning("id");
  const [ay2526] = await knex("academic_years")
    .insert({ label: "2025-26", is_current: true, sort_order: 3 })
    .returning("id");

  const yearId2324 = ay2324.id as number;
  const yearId2425 = ay2425.id as number;
  const yearId2526 = ay2526.id as number;

  // ─── Zones ───
  const [zoneSouth] = await knex("zones")
    .insert({ name: "South" })
    .returning("id");
  const [zoneWest] = await knex("zones")
    .insert({ name: "West" })
    .returning("id");
  const [zoneNorth] = await knex("zones")
    .insert({ name: "North" })
    .returning("id");

  const southId = zoneSouth.id as number;
  const westId = zoneWest.id as number;
  const northId = zoneNorth.id as number;

  // ─── Executives ───
  const [exAshwin] = await knex("executives")
    .insert({ name: "Ashwin Adhikari" })
    .returning("id");
  const [exMohit] = await knex("executives")
    .insert({ name: "Mohit Kumar" })
    .returning("id");
  const [exTushar] = await knex("executives")
    .insert({ name: "Tushar Teldhune" })
    .returning("id");
  const [exSyed] = await knex("executives")
    .insert({ name: "Syed Mohiuddin" })
    .returning("id");

  const ashwinId = exAshwin.id as number;
  const mohitId = exMohit.id as number;
  const tusharId = exTushar.id as number;
  const syedId = exSyed.id as number;

  // ─── Executive-Zone Mappings ───
  await knex("executive_zones").insert([
    { executive_id: ashwinId, zone_id: southId },
    { executive_id: ashwinId, zone_id: westId },
    { executive_id: mohitId, zone_id: northId },
    { executive_id: tusharId, zone_id: westId },
    { executive_id: syedId, zone_id: southId },
  ]);

  // ─── Schools ───
  // Helper to insert a school and its enrollment
  async function insertSchool(
    name: string,
    zoneId: number,
    executiveId: number,
    studentCount: number,
    state: string | null = null,
    board: string | null = null
  ): Promise<number> {
    const [school] = await knex("schools")
      .insert({
        name,
        zone_id: zoneId,
        executive_id: executiveId,
        state,
        board,
      })
      .returning("id");
    await knex("enrollments").insert({
      school_id: school.id,
      academic_year_id: yearId2526,
      student_count: studentCount,
    });
    // Also add quiz participation for 2025-26
    await knex("quiz_participation").insert({
      school_id: school.id,
      academic_year_id: yearId2526,
    });
    return school.id as number;
  }

  // South zone schools (from GSL 2025 Onboarded School Data)
  await insertSchool("Vaels International School", southId, ashwinId, 144, "Tamil Nadu", "CBSE");
  await insertSchool("DPS Bangalore North", southId, syedId, 73, "Karnataka", "CBSE");
  await insertSchool("DPS Bangalore East", southId, ashwinId, 80, "Karnataka", "CBSE");
  await insertSchool("Global City International School (CBSE)", southId, ashwinId, 169, "Karnataka", "CBSE");
  await insertSchool("Global City International School (Cambridge)", southId, ashwinId, 156, "Karnataka", "Cambridge");
  await insertSchool("Sri Rajasree Educational Society", southId, ashwinId, 40, "Andhra Pradesh", "CBSE");
  await insertSchool("CHIREC International Academy", southId, ashwinId, 51, "Telangana", "CBSE");
  await insertSchool("Caledonian International School", southId, syedId, 50, "Punjab", "CBSE");
  await insertSchool("SSNP School", southId, syedId, 58, "Karnataka", "CBSE");
  await insertSchool("Bapuji PSSEMR School - CBSE", southId, syedId, 95, "Karnataka", "CBSE");

  // West zone schools
  await insertSchool("RN Shah International School", westId, ashwinId, 46, "Maharashtra", "CBSE");
  await insertSchool("Sanjay Ghodawat International School", westId, tusharId, 153, "Maharashtra", "CBSE");
  await insertSchool("HVB Global Academy", westId, ashwinId, 4, "Maharashtra", "CBSE");
  await insertSchool("Bharati Vidyapeeth Rabindranath Tagore School of Excellence", westId, tusharId, 24, "Maharashtra", "CBSE");
  await insertSchool("The Cambria International School", westId, ashwinId, 15, "Maharashtra", "CBSE");
  await insertSchool("Kalyani School", westId, tusharId, 3, "Maharashtra", "CBSE");
  await insertSchool("Wisdom High International School", westId, tusharId, 10, "Maharashtra", "CBSE");
  await insertSchool("Laxmi Global School", westId, ashwinId, 9, "Gujarat", "CBSE");
  await insertSchool("Bapuji PSSEMR School - CAIE", westId, tusharId, 44, "Karnataka", "CAIE");
  await insertSchool("Billabong High International School", westId, tusharId, 33, "Maharashtra", "CBSE");
  await insertSchool("Apple Global School", westId, ashwinId, 42, "Gujarat", "CBSE");

  // North zone schools
  await insertSchool("GD International School", northId, mohitId, 7, "Haryana", "CBSE");
  await insertSchool("Alma Mater School", northId, mohitId, 14, "Rajasthan", "CBSE");
  await insertSchool("Kulachi Hansraj Model School", northId, mohitId, 6, "Delhi", "CBSE");
  await insertSchool("Foundation World School", northId, mohitId, 9, "Jammu & Kashmir", "CBSE");
  await insertSchool("Ayesha Ali Academy", northId, mohitId, 5, "Jammu & Kashmir", "CBSE");

  // ─── Quiz Results (2025-26) ───
  const quizResults = [
    // Level 1 Offline
    { academic_year_id: yearId2526, level: 1, mode: "Offline", grade: 6, avg_score: 21.41, max_score: 30 },
    { academic_year_id: yearId2526, level: 1, mode: "Offline", grade: 7, avg_score: 22.26, max_score: 30 },
    { academic_year_id: yearId2526, level: 1, mode: "Offline", grade: 8, avg_score: 23.46, max_score: 30 },
    { academic_year_id: yearId2526, level: 1, mode: "Offline", grade: 9, avg_score: 22.85, max_score: 30 },
    { academic_year_id: yearId2526, level: 1, mode: "Offline", grade: 10, avg_score: 20.01, max_score: 30 },
    // Level 1 Online
    { academic_year_id: yearId2526, level: 1, mode: "Online", grade: 6, avg_score: 22.73, max_score: 30 },
    { academic_year_id: yearId2526, level: 1, mode: "Online", grade: 7, avg_score: 21.62, max_score: 30 },
    // Level 2 Offline
    { academic_year_id: yearId2526, level: 2, mode: "Offline", grade: 8, avg_score: 22.33, max_score: 30 },
    { academic_year_id: yearId2526, level: 2, mode: "Offline", grade: 9, avg_score: 24.34, max_score: 30 },
    { academic_year_id: yearId2526, level: 2, mode: "Offline", grade: 10, avg_score: 21.01, max_score: 30 },
  ];
  await knex("quiz_results").insert(quizResults);

  // ─── Documentation Items (2025-26) — 24 items, all available ───
  // Names match the canonical YP_Documentation_Tracker.xlsx
  const docs2526 = [
    { category: "School List", sub_category: "Enrolled Schools", document_name: "Enrolled Schools", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Programme Workflow", sub_category: "Workflow", document_name: "End-to-end YP workflow", level: "Common", owner: "Pradeep", is_available: true },
    { category: "Books+Content", sub_category: "Content", document_name: "Books & Content", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "PDF", document_name: "Quiz PDF", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "Google Form", document_name: "Quiz Form", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "Google Form", document_name: "Quiz Form", level: "Intermediate", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "Scoring Sheet", document_name: "Quiz Scores", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Masterclass", sub_category: "PPT Deck", document_name: "Deck with content", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Masterclass", sub_category: "Recording", document_name: "Masterclass Recording", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Masterclass", sub_category: "PPT", document_name: "Student Pitch Deck Template", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Mentorship", sub_category: "Content", document_name: "Content Outline", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Mentorship", sub_category: "Recording", document_name: "Phase 1 Recording", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Mentorship", sub_category: "Recording", document_name: "Phase 2 Pitch Feedback", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Mentorship", sub_category: "PPT", document_name: "Mentorship Stage Pitch", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "PPT", document_name: "Online Jury Pitch", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "PPT", document_name: "Launchpad Pitch", level: "Beginner + Intermediate", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "Recording", document_name: "Jury Recording", level: "Common", owner: "Pradeep", is_available: true },
    { category: "Online Jury", sub_category: "Guide", document_name: "Jury Guide", level: "Common", owner: "Pradeep", is_available: true },
    { category: "Online Jury", sub_category: "Guide", document_name: "Student Guide", level: "Common", owner: "Pradeep", is_available: true },
    { category: "Online Jury", sub_category: "Guide", document_name: "Coordinator Guide", level: "Common", owner: "Pradeep", is_available: true },
    { category: "Online Jury", sub_category: "Rubric", document_name: "Evaluation Rubric", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Online Jury", sub_category: "Recording", document_name: "Launchpad Pitch Recording", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Launchpad", sub_category: "Rubric", document_name: "Offline Jury Scoring From", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
    { category: "Launchpad", sub_category: "Evaluation", document_name: "Offline Jury Marksheet", level: "Beginner + Intermediate", owner: "Pradeep", is_available: true },
  ].map((d) => ({ ...d, academic_year_id: yearId2526 }));

  await knex("documentation_items").insert(docs2526);

  // ─── Documentation Items (2024-25) — 17 items, 4 unavailable ───
  // Names match the canonical YP_Documentation_Tracker - 2024-25.xlsx
  const docs2425 = [
    { category: "Programme Workflow", sub_category: "Workflow", document_name: "End-to-end YP workflow", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Books+Content", sub_category: "Content", document_name: "Books & Content", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "PDF", document_name: "Quiz PDF", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Quiz", sub_category: "Scoring Sheet", document_name: "Quiz Scores", level: "Beginner", owner: "Gowri", is_available: false },
    { category: "Masterclass", sub_category: "PPT Deck", document_name: "Deck with content", level: "Beginner", owner: null, is_available: false },
    { category: "Masterclass", sub_category: "Recording", document_name: "Masterclass Recording", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Masterclass", sub_category: "PPT", document_name: "Student Pitch Deck Template", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Mentorship", sub_category: "Content & PPT", document_name: "Content Outline", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "PPT", document_name: "Online Jury Pitch", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "PPT", document_name: "Launchpad Pitch", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Student Pitches", sub_category: "Recording", document_name: "Jury Recording", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Online Jury", sub_category: "Guide", document_name: "Jury Guide", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Online Jury", sub_category: "Guide", document_name: "Student Guide", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Online Jury", sub_category: "Rubric", document_name: "Evaluation Rubric", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Online Jury", sub_category: "Recording", document_name: "Launchpad Pitch Recording", level: "Beginner", owner: "Gowri", is_available: true },
    { category: "Launchpad", sub_category: "Rubric", document_name: "Offline Jury Scoring From", level: "Beginner", owner: "Gowri", is_available: false },
    { category: "Launchpad", sub_category: "Evaluation", document_name: "Offline Jury Marksheet", level: "Beginner", owner: "Gowri", is_available: false },
  ].map((d) => ({ ...d, academic_year_id: yearId2425 }));

  await knex("documentation_items").insert(docs2425);

  // ─── YLP Teams ───
  const teamNames = [
    "DERMX",
    "Chakki on Wheels",
    "Plasmo Guard",
    "MFC Labs",
    "Kavach",
    "Aervida",
    "Lumino",
    "Fabrix",
    "Spine-O-Guard",
    "Saahara",
  ];

  const teamIds: number[] = [];
  for (const name of teamNames) {
    const [team] = await knex("ylp_teams").insert({ name }).returning("id");
    teamIds.push(team.id as number);
  }

  // Create team recordings for both years (URLs backfilled by 002_backfill_links)
  const teamRecordings = teamIds.flatMap((teamId) => [
    { team_id: teamId, academic_year_id: yearId2425, recording_url: null },
    { team_id: teamId, academic_year_id: yearId2526, recording_url: null },
  ]);
  await knex("team_recordings").insert(teamRecordings);
}
