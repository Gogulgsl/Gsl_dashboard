import db from "../db/knex.js";

export async function getComparison(yearId1: number, yearId2: number, yearLabel1: string, yearLabel2: string) {
  // School counts per year
  const schoolCounts = await Promise.all(
    [yearId1, yearId2].map(async (yearId) => {
      const result = await db("enrollments")
        .where({ academic_year_id: yearId })
        .countDistinct("school_id as count")
        .first();
      return Number(result?.count ?? 0);
    })
  );

  // Student counts per year
  const studentCounts = await Promise.all(
    [yearId1, yearId2].map(async (yearId) => {
      const result = await db("enrollments")
        .where({ academic_year_id: yearId })
        .sum("student_count as total")
        .first();
      return Number(result?.total ?? 0);
    })
  );

  // Doc coverage per year
  const docCoverage = await Promise.all(
    [yearId1, yearId2].map(async (yearId) => {
      const stats = await db("documentation_items")
        .where({ academic_year_id: yearId })
        .select(
          db.raw("COUNT(*) as total"),
          db.raw("COUNT(*) FILTER (WHERE is_available = true) as available")
        )
        .first();
      const total = Number(stats?.total ?? 0);
      const available = Number(stats?.available ?? 0);
      return {
        total,
        available,
        pct: total > 0 ? Math.round((available / total) * 100) : 0,
      };
    })
  );

  // Category-level doc completion per year
  const categoryCompletion = await Promise.all(
    [yearId1, yearId2].map(async (yearId) => {
      const rows = await db("documentation_items")
        .where({ academic_year_id: yearId })
        .groupBy("category")
        .select(
          "category",
          db.raw("COUNT(*) as total"),
          db.raw("COUNT(*) FILTER (WHERE is_available = true) as available")
        )
        .orderBy("category");

      return rows.map((r) => ({
        category: r.category,
        total: Number(r.total),
        available: Number(r.available),
        pct: Number(r.total) > 0 ? Math.round((Number(r.available) / Number(r.total)) * 100) : 0,
      }));
    })
  );

  return {
    years: [yearLabel1, yearLabel2],
    schools: {
      [yearLabel1]: schoolCounts[0],
      [yearLabel2]: schoolCounts[1],
    },
    students: {
      [yearLabel1]: studentCounts[0],
      [yearLabel2]: studentCounts[1],
    },
    doc_coverage: {
      [yearLabel1]: docCoverage[0],
      [yearLabel2]: docCoverage[1],
    },
    category_completion: {
      [yearLabel1]: categoryCompletion[0],
      [yearLabel2]: categoryCompletion[1],
    },
  };
}
