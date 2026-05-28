import type { Knex } from 'knex';
import ExcelJS from 'exceljs';
import path from 'path';

const execNameNorm: Record<string, string> = {
  'BalaChandra Bali': 'Balachandra Bali',
  'Balachandra Bali': 'Balachandra Bali',
  'Balur R': 'Balu R',
  'Pratik Dastidar': 'Pratik Dastidar',
};

function normExec(name: string): string {
  return execNameNorm[name] ?? name;
}

function toBool(val: string): boolean {
  const v = val.toLowerCase().trim();
  return v === 'yes' || v === 'true';
}

export async function seed(knex: Knex): Promise<void> {
  // 1. Ensure programmes exist
  await knex.raw(`INSERT INTO programmes (code, name) VALUES ('YP', 'Young Pioneers') ON CONFLICT (code) DO NOTHING`);
  await knex.raw(`INSERT INTO programmes (code, name) VALUES ('STEM', 'STEM') ON CONFLICT (code) DO NOTHING`);

  const ypProg = await knex('programmes').where({ code: 'YP' }).first('id');
  const stemProg = await knex('programmes').where({ code: 'STEM' }).first('id');

  // 2. Backfill existing schools as YP
  await knex('schools').whereNull('programme_id').update({ programme_id: ypProg.id });

  // 3. Ensure East zone
  await knex.raw(`INSERT INTO zones (name) VALUES ('East') ON CONFLICT (name) DO NOTHING`);

  const zones = await knex('zones').select('id', 'name');
  const zoneMap: Record<string, number> = {};
  for (const z of zones) zoneMap[z.name] = z.id;

  // 4. Read Excel
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.resolve(__dirname, '../../GSL 2025 Onboarded School Data (1).xlsx'));
  const stemSheet = wb.worksheets[1]; // STEM pipeline
  const adoptedSheet = wb.worksheets[3]; // STEM adopted

  // 5. Collect all executive names from both sheets, insert new ones
  const allExecs = new Set<string>();
  const execZones = new Map<string, Set<string>>();

  for (let r = 2; r <= stemSheet.rowCount; r++) {
    const row = stemSheet.getRow(r);
    const exec = normExec((row.getCell(10).text ?? '').trim());
    const zone = (row.getCell(2).text ?? '').trim();
    if (exec && zone) {
      allExecs.add(exec);
      if (!execZones.has(exec)) execZones.set(exec, new Set());
      execZones.get(exec)!.add(zone);
    }
  }
  for (let r = 2; r <= adoptedSheet.rowCount; r++) {
    const row = adoptedSheet.getRow(r);
    const exec = normExec((row.getCell(7).text ?? '').trim());
    const zone = (row.getCell(4).text ?? '').trim();
    if (exec && zone) {
      allExecs.add(exec);
      if (!execZones.has(exec)) execZones.set(exec, new Set());
      execZones.get(exec)!.add(zone);
    }
  }

  for (const name of allExecs) {
    await knex.raw(`INSERT INTO executives (name) VALUES (?) ON CONFLICT (name) DO NOTHING`, [name]);
  }

  const executives = await knex('executives').select('id', 'name');
  const execMap: Record<string, number> = {};
  for (const e of executives) execMap[e.name] = e.id;

  // Insert executive_zones
  for (const [exec, zoneSet] of execZones) {
    const execId = execMap[exec];
    if (!execId) continue;
    for (const zoneName of zoneSet) {
      const zoneId = zoneMap[zoneName];
      if (!zoneId) continue;
      await knex.raw(
        `INSERT INTO executive_zones (executive_id, zone_id) VALUES (?, ?) ON CONFLICT DO NOTHING`,
        [execId, zoneId]
      );
    }
  }

  // 6. Process Sheet 1 (STEM pipeline) — insert schools + details
  // Track inserted schools by a normalized key for dedup with sheet 3
  const insertedSchools = new Map<string, number>(); // normalized_name -> school_id
  let s1Inserted = 0;
  let s1Skipped = 0;

  for (let r = 2; r <= stemSheet.rowCount; r++) {
    const row = stemSheet.getRow(r);
    const name = (row.getCell(4).text ?? '').trim();
    const zone = (row.getCell(2).text ?? '').trim();
    const city = (row.getCell(3).text ?? '').trim() || null;
    const mouSigned = toBool((row.getCell(5).text ?? ''));
    const collabYear = (row.getCell(6).text ?? '').trim() || null;
    const mouYear = (row.getCell(7).text ?? '').trim() || null;
    const rapport = toBool((row.getCell(8).text ?? ''));
    const sessions = toBool((row.getCell(9).text ?? ''));
    const exec = normExec((row.getCell(10).text ?? '').trim());
    const codeRaw = (row.getCell(11).text ?? '').trim();
    const schoolCode = (codeRaw && !codeRaw.includes('/') && codeRaw.startsWith('SCH')) ? codeRaw : null;
    const trainer = (row.getCell(12).text ?? '').trim() || null;
    const trainerLogin = toBool((row.getCell(13).text ?? ''));

    if (!name) continue;

    const zoneId = zoneMap[zone];
    const execId = exec ? execMap[exec] : null;
    if (!zoneId) { s1Skipped++; continue; }

    const [school] = await knex('schools').insert({
      name,
      city,
      state: null,
      board: null,
      school_code: schoolCode,
      zone_id: zoneId,
      executive_id: execId,
      programme_id: stemProg.id,
    }).returning('id');

    await knex('stem_school_details').insert({
      school_id: school.id,
      mou_signed: mouSigned,
      collaboration_year: collabYear,
      mou_signed_year: mouYear,
      rapport_status: rapport,
      started_sessions: sessions,
      trainer_name: trainer,
      trainer_login_created: trainerLogin,
      adoption_created: false,
      trainer_dashboard: null,
      source_sheet: 'STEM_Pipeline',
    });

    const normKey = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    insertedSchools.set(normKey, school.id);
    s1Inserted++;
  }
  console.log(`[stem] Sheet 1 (pipeline): ${s1Inserted} inserted, ${s1Skipped} skipped`);

  // 7. Process Sheet 3 (adopted) — merge or insert
  let s3Merged = 0;
  let s3Inserted = 0;
  let s3Skipped = 0;

  for (let r = 2; r <= adoptedSheet.rowCount; r++) {
    const row = adoptedSheet.getRow(r);
    const name = (row.getCell(2).text ?? '').trim();
    const city = (row.getCell(3).text ?? '').trim() || null;
    const zone = (row.getCell(4).text ?? '').trim();
    const schoolCode = (row.getCell(5).text ?? '').trim() || null;
    const adopted = toBool((row.getCell(6).text ?? ''));
    const exec = normExec((row.getCell(7).text ?? '').trim());
    const trainer = (row.getCell(8).text ?? '').trim() || null;
    const trainerDash = (row.getCell(9).text ?? '').trim() || null;
    const notes = (row.getCell(10).text ?? '').trim() || null;

    if (!name) continue;

    const normKey = name.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Check if school was already inserted from Sheet 1
    const existingId = insertedSchools.get(normKey);
    if (existingId) {
      // Merge: update stem_school_details with adoption fields
      await knex('stem_school_details').where({ school_id: existingId }).update({
        adoption_created: adopted,
        trainer_dashboard: trainerDash,
        notes,
        source_sheet: 'Both',
        trainer_name: knex.raw(`COALESCE(trainer_name, ?)`, [trainer]),
      });
      // Update school_code if it was null
      if (schoolCode && schoolCode.startsWith('SCH')) {
        await knex('schools').where({ id: existingId }).whereNull('school_code').update({ school_code: schoolCode });
      }
      s3Merged++;
      continue;
    }

    // Not found in sheet 1 — check by school_code match
    let matchedId: number | null = null;
    if (schoolCode && schoolCode.startsWith('SCH')) {
      const match = await knex('schools').where({ school_code: schoolCode, programme_id: stemProg.id }).first('id');
      if (match) matchedId = match.id;
    }

    if (matchedId) {
      await knex('stem_school_details').where({ school_id: matchedId }).update({
        adoption_created: adopted,
        trainer_dashboard: trainerDash,
        notes,
        source_sheet: 'Both',
      });
      s3Merged++;
      continue;
    }

    // Truly new school from Sheet 3
    const zoneId = zoneMap[zone];
    const execId = exec ? execMap[exec] : null;
    if (!zoneId) { s3Skipped++; continue; }

    const [school] = await knex('schools').insert({
      name,
      city,
      state: null,
      board: null,
      school_code: (schoolCode && schoolCode.startsWith('SCH')) ? schoolCode : null,
      zone_id: zoneId,
      executive_id: execId,
      programme_id: stemProg.id,
    }).returning('id');

    await knex('stem_school_details').insert({
      school_id: school.id,
      mou_signed: false,
      collaboration_year: null,
      mou_signed_year: null,
      rapport_status: false,
      started_sessions: false,
      trainer_name: trainer,
      trainer_login_created: false,
      adoption_created: adopted,
      trainer_dashboard: trainerDash,
      notes,
      source_sheet: 'STEM_Adopted',
    });

    insertedSchools.set(normKey, school.id);
    s3Inserted++;
  }
  console.log(`[stem] Sheet 3 (adopted): ${s3Merged} merged, ${s3Inserted} new, ${s3Skipped} skipped`);

  // Summary
  const total = await knex('schools').where({ programme_id: stemProg.id }).count('* as c').first();
  const ypTotal = await knex('schools').where({ programme_id: ypProg.id }).count('* as c').first();
  console.log(`[stem] Final: ${ypTotal?.c} YP schools, ${total?.c} STEM schools`);
}
