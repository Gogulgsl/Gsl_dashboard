import type { Knex } from 'knex';
import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';

function resolveCellUrl(cell: ExcelJS.Cell): string | null {
  const text = (cell.text ?? '').trim();
  const hyperlink = (cell as any).hyperlink as string | undefined;

  if (text.startsWith('http://') || text.startsWith('https://')) {
    return text;
  }
  if (hyperlink && hyperlink.length > 30 && (hyperlink.startsWith('http://') || hyperlink.startsWith('https://'))) {
    return hyperlink;
  }
  if (hyperlink) {
    return hyperlink;
  }
  return null;
}

async function backfillDocsFromExcel(
  knex: Knex,
  filePath: string,
  yearLabel: string,
) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[backfill] file not found, skipping: ${filePath}`);
    return;
  }

  const year = await knex('academic_years').where({ label: yearLabel }).first('id');
  if (!year) {
    console.warn(`[backfill] academic_year ${yearLabel} not found, skipping`);
    return;
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);

  // ── Sheet 1: Documentation Items ──
  const sheet1 = wb.worksheets[0];
  let updated = 0;
  let unmatched = 0;

  for (let r = 2; r <= sheet1.rowCount; r++) {
    const row = sheet1.getRow(r);
    const category = (row.getCell(2).text ?? '').trim();
    const subCategory = (row.getCell(3).text ?? '').trim() || null;
    const docName = (row.getCell(4).text ?? '').trim();
    const level = (row.getCell(5).text ?? '').trim() || null;
    const url = resolveCellUrl(row.getCell(8));

    if (!category && !docName) continue;
    if (!url) continue; // unavailable items have no URL — skip silently

    const query = knex('documentation_items').where({ academic_year_id: year.id });
    query.where({ category, document_name: docName });
    if (subCategory) query.where({ sub_category: subCategory });
    else query.whereNull('sub_category');
    if (level) query.where({ level });
    else query.whereNull('level');

    const n = await query.update({ link: url, is_available: true });
    if (n === 0) {
      console.warn(`[backfill ${yearLabel}] no row matched: ${category} / ${docName} (sub=${subCategory}, level=${level})`);
      unmatched++;
    } else {
      updated += n;
    }
  }
  console.log(`[backfill ${yearLabel}] documentation_items: ${updated} updated, ${unmatched} unmatched`);

  // ── Sheet 2: YLP Team Recordings ──
  const sheet2 = wb.worksheets[1];
  let teamUpdated = 0;
  let teamCreated = 0;

  for (let r = 2; r <= sheet2.rowCount; r++) {
    const row = sheet2.getRow(r);
    const teamName = (row.getCell(1).text ?? '').trim();
    if (!teamName) continue;

    const url = resolveCellUrl(row.getCell(2));
    if (!url) continue;

    const team = await knex('ylp_teams').where({ name: teamName }).first('id');
    if (!team) {
      console.warn(`[backfill ${yearLabel}] ylp_team not found: ${teamName}`);
      continue;
    }

    const existing = await knex('team_recordings')
      .where({ team_id: team.id, academic_year_id: year.id })
      .first('id');

    if (existing) {
      await knex('team_recordings').where({ id: existing.id }).update({ recording_url: url });
      teamUpdated++;
    } else {
      await knex('team_recordings').insert({
        team_id: team.id,
        academic_year_id: year.id,
        recording_url: url,
      });
      teamCreated++;
    }
  }
  console.log(`[backfill ${yearLabel}] team_recordings: ${teamUpdated} updated, ${teamCreated} created`);
}

export async function seed(knex: Knex): Promise<void> {
  const root = path.resolve(__dirname, '../..');

  await backfillDocsFromExcel(
    knex,
    path.join(root, 'YP_Documentation_Tracker (3).xlsx'),
    '2025-26',
  );

  await backfillDocsFromExcel(
    knex,
    path.join(root, 'YP_Documentation_Tracker - 2024-25.xlsx'),
    '2024-25',
  );
}
