import db from "../db/knex.js";

export async function getDocumentation(academicYearId: number) {
  const rows = await db("documentation_items")
    .where({ academic_year_id: academicYearId })
    .select(
      "id",
      "category",
      "sub_category",
      "document_name",
      "level",
      "owner",
      "is_available",
      "link",
      "last_updated",
      "date_added"
    )
    .orderBy(["category", "sub_category", "document_name"]);

  // Group by category
  const grouped: Record<
    string,
    Array<{
      id: number;
      category: string;
      sub_category: string | null;
      document_name: string;
      level: string | null;
      owner: string | null;
      is_available: boolean;
      link: string | null;
      last_updated: string | null;
      date_added: string | null;
    }>
  > = {};

  for (const row of rows) {
    if (!grouped[row.category]) {
      grouped[row.category] = [];
    }
    grouped[row.category].push(row);
  }

  // Coverage stats
  const coverage = await getDocCoverage(academicYearId);

  return {
    categories: grouped,
    coverage,
  };
}

export async function updateDocItem(id: number, fields: Record<string, unknown>) {
  return db("documentation_items").where({ id }).update(fields);
}

export async function getDocCoverage(academicYearId: number) {
  const stats = await db("documentation_items")
    .where({ academic_year_id: academicYearId })
    .select(
      db.raw("COUNT(*) as total"),
      db.raw("COUNT(*) FILTER (WHERE is_available = true) as available"),
      db.raw("COUNT(*) FILTER (WHERE is_available = false) as unavailable")
    )
    .first();

  const total = Number(stats?.total ?? 0);
  const available = Number(stats?.available ?? 0);
  const unavailable = Number(stats?.unavailable ?? 0);
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;

  return { total, available, unavailable, pct };
}
