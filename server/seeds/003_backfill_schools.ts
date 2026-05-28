import type { Knex } from 'knex';
import ExcelJS from 'exceljs';
import path from 'path';

export async function seed(knex: Knex): Promise<void> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.resolve(__dirname, '../../GSL 2025 Onboarded School Data (1).xlsx'));

  const enrollSheet = wb.worksheets[0]; // "YP Enrollment as per Acc"
  const ypSheet = wb.worksheets[2];     // "Young Pioneers"

  // Build enrollment data from Sheet 0 (city, state, student_count, school_code)
  const enrollData: Array<{
    name: string; city: string; state: string;
    studentCount: number; schoolCode: string | null;
  }> = [];

  for (let r = 2; r <= enrollSheet.rowCount; r++) {
    const row = enrollSheet.getRow(r);
    const name = (row.getCell(2).text ?? '').trim();
    const city = (row.getCell(3).text ?? '').trim() || null;
    const state = (row.getCell(4).text ?? '').trim() || null;
    const studentCount = parseInt((row.getCell(6).text ?? '0').trim(), 10) || 0;
    const codeRaw = (row.getCell(7).text ?? '').trim();
    const schoolCode = (codeRaw && codeRaw !== 'NA' && codeRaw !== 'Pending') ? codeRaw : null;
    if (!name) continue;
    enrollData.push({ name, city: city ?? '', state: state ?? '', studentCount, schoolCode });
  }

  // Build zone/exec data from Sheet 2 (Young Pioneers)
  const ypData: Array<{
    name: string; zone: string; executive: string;
    city: string; state: string; schoolCode: string | null;
  }> = [];

  for (let r = 2; r <= ypSheet.rowCount; r++) {
    const row = ypSheet.getRow(r);
    const name = (row.getCell(4).text ?? '').trim();
    const zone = (row.getCell(3).text ?? '').trim();
    const city = (row.getCell(5).text ?? '').trim();
    const state = (row.getCell(6).text ?? '').trim();
    const executive = (row.getCell(8).text ?? '').trim();
    const codeRaw = (row.getCell(9).text ?? '').trim();
    const schoolCode = (codeRaw && codeRaw !== 'NA' && codeRaw !== 'Pending' && !codeRaw.includes('same')) ? codeRaw : null;
    if (!name || !zone) continue;
    ypData.push({ name, zone, executive, city, state, schoolCode });
  }

  // Map Excel school names to DB school names
  const nameMap: Record<string, string> = {
    'DPS Bangalore North (Cambridge Section)': 'DPS Bangalore North',
    'DPS Bangalore, North': 'DPS Bangalore North',
    'DPS Bangalore East (Cambridge Section) /K.K. EDUCATIONAL AND CHARITABLE TRUST': 'DPS Bangalore East',
    'DPS Bangalore, East': 'DPS Bangalore East',
    'Global City International School (Cambridge Board)': 'Global City International School (Cambridge)',
    'Global City Bangalore International': 'Global City International School (CBSE)',
    'Global City Bangalore Cambridge Section': 'Global City International School (Cambridge)',
    'Sanjay Ghodawat International': 'Sanjay Ghodawat International School',
    'BVP Rabindranath School of Excellence': 'Bharati Vidyapeeth Rabindranath Tagore School of Excellence',
    'Laurel Global School': 'Sri Rajasree Educational Society',
    'Chirec International Academy': 'CHIREC International Academy',
    'The Cambria International School & Jr College': 'The Cambria International School',
    'Cambria International School': 'The Cambria International School',
    'Wisdom High International School, Nashik': 'Wisdom High International School',
    'Bapuji Educational Association _PSSEMR School - CBSE': 'Bapuji PSSEMR School - CBSE',
    'PSSEMR School': 'Bapuji PSSEMR School - CBSE',
    'Bapuji Educational Association _Pssemr School - CAIE': 'Bapuji PSSEMR School - CAIE',
  };

  // Normalize state names
  const stateMap: Record<string, string> = {
    'Tamilnadu': 'Tamil Nadu',
    'Tamil Nadu': 'Tamil Nadu',
    'Telengana': 'Telangana',
    'Telangana': 'Telangana',
    'Hayana': 'Haryana',
    'Haryana': 'Haryana',
    'Jammu & Kashmir': 'Jammu & Kashmir',
  };
  function normalizeState(s: string): string { return stateMap[s] ?? s; }

  // Load zones and executives
  const zones = await knex('zones').select('id', 'name');
  const zoneIdMap: Record<string, number> = {};
  for (const z of zones) zoneIdMap[z.name] = z.id;

  const executives = await knex('executives').select('id', 'name');
  const execIdMap: Record<string, number> = {};
  for (const e of executives) execIdMap[e.name] = e.id;

  const year = await knex('academic_years').where({ label: '2025-26' }).first('id');
  if (!year) throw new Error('2025-26 year not found');

  let updated = 0;
  let skipped = 0;

  // Process enrollment sheet for city, state, school_code
  for (const e of enrollData) {
    const dbName = nameMap[e.name] ?? e.name;
    const school = await knex('schools').where({ name: dbName }).first('id');
    if (!school) {
      console.warn(`[schools] enrollment: no DB match for "${e.name}" (mapped: "${dbName}")`);
      skipped++;
      continue;
    }

    const fields: Record<string, unknown> = {};
    if (e.city) fields.city = e.city;
    if (e.state) fields.state = normalizeState(e.state);
    if (e.schoolCode) fields.school_code = e.schoolCode;

    if (Object.keys(fields).length > 0) {
      await knex('schools').where({ id: school.id }).update(fields);
    }
    updated++;
  }
  console.log(`[schools] enrollment sheet: ${updated} updated, ${skipped} skipped`);

  // Process YP sheet for zone, executive, and fill any missing city/state/code
  let zpUpdated = 0;
  let zpSkipped = 0;

  for (const yp of ypData) {
    const dbName = nameMap[yp.name] ?? yp.name;
    const school = await knex('schools').where({ name: dbName }).first('id', 'city', 'state', 'school_code');
    if (!school) {
      // Check if this is a new school we need to add
      if (dbName === yp.name && !Object.values(nameMap).includes(yp.name)) {
        console.warn(`[schools] YP: no DB match for "${yp.name}" — skipping (not in enrollment sheet)`);
      }
      zpSkipped++;
      continue;
    }

    const fields: Record<string, unknown> = {};

    // Update zone
    if (yp.zone && zoneIdMap[yp.zone]) {
      fields.zone_id = zoneIdMap[yp.zone];
    }

    // Update executive
    if (yp.executive && execIdMap[yp.executive]) {
      fields.executive_id = execIdMap[yp.executive];
    }

    // Fill city/state if not already set from enrollment
    if (yp.city && !school.city) fields.city = yp.city;
    if (yp.state && !school.state) fields.state = normalizeState(yp.state);
    if (yp.schoolCode && !school.school_code) fields.school_code = yp.schoolCode;

    if (Object.keys(fields).length > 0) {
      await knex('schools').where({ id: school.id }).update(fields);
    }
    zpUpdated++;
  }
  console.log(`[schools] YP sheet: ${zpUpdated} updated, ${zpSkipped} skipped`);

  // Final summary
  const finalSchools = await knex('schools')
    .leftJoin('zones', 'zones.id', 'schools.zone_id')
    .leftJoin('executives', 'executives.id', 'schools.executive_id')
    .select('schools.name', 'schools.city', 'schools.state', 'schools.school_code',
            'zones.name as zone', 'executives.name as exec')
    .orderBy('schools.name');

  const missing: string[] = [];
  for (const s of finalSchools) {
    if (!s.city) missing.push(`${s.name}: no city`);
    if (!s.state) missing.push(`${s.name}: no state`);
  }
  if (missing.length > 0) {
    console.log(`[schools] still missing: ${missing.join('; ')}`);
  } else {
    console.log(`[schools] all ${finalSchools.length} schools have city + state`);
  }
}
