import db from "../db/knex.js";

export async function getQuizResults(academicYearId: number) {
  const rows = await db("quiz_results")
    .where({ academic_year_id: academicYearId })
    .select("level", "mode", "grade", "avg_score", "max_score", "schools_participating", "student_count")
    .orderBy([
      { column: "level", order: "asc" },
      { column: "mode", order: "asc" },
      { column: "grade", order: "asc" },
    ]);

  // Group by level and mode
  const grouped: Record<
    string,
    {
      level: number;
      mode: string;
      results: Array<{
        grade: number;
        avg_score: number;
        max_score: number;
        schools_participating: number | null;
        student_count: number | null;
      }>;
    }
  > = {};

  for (const row of rows) {
    const key = `L${row.level}_${row.mode}`;
    if (!grouped[key]) {
      grouped[key] = {
        level: row.level,
        mode: row.mode,
        results: [],
      };
    }
    grouped[key].results.push({
      grade: row.grade,
      avg_score: Number(row.avg_score),
      max_score: row.max_score,
      schools_participating: row.schools_participating,
      student_count: row.student_count,
    });
  }

  return Object.values(grouped);
}

export async function getQuizResultsFlat(academicYearId: number) {
  return db("quiz_results")
    .where({ academic_year_id: academicYearId })
    .select("id", "level", "mode", "grade", "avg_score", "max_score")
    .orderBy([
      { column: "level", order: "asc" },
      { column: "mode", order: "asc" },
      { column: "grade", order: "asc" },
    ]);
}

export async function updateQuizResult(id: number, fields: Record<string, unknown>) {
  return db("quiz_results").where({ id }).update(fields);
}
