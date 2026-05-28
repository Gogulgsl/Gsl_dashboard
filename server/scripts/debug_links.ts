import ExcelJS from 'exceljs';
import path from 'path';

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.resolve(__dirname, '../../YP_Documentation_Tracker (3).xlsx'));

  const sheet1 = wb.worksheets[0];
  for (let r = 2; r <= sheet1.rowCount; r++) {
    const row = sheet1.getRow(r);
    const category = (row.getCell(2).text ?? '').trim();
    const docName = (row.getCell(4).text ?? '').trim();
    if (!category && !docName) continue;

    const cell = row.getCell(8);
    const text = (cell.text ?? '').trim();
    const hyperlink = (cell as any).hyperlink as string | undefined;
    const value = cell.value;
    const type = cell.type;

    console.log(`--- Row ${r}: ${docName} ---`);
    console.log(`  cell.type:      ${type} (${ExcelJS.ValueType[type]})`);
    console.log(`  cell.text:      [${text.length}] ${text}`);
    console.log(`  cell.hyperlink: [${hyperlink?.length ?? 0}] ${hyperlink ?? 'NONE'}`);
    if (typeof value === 'object' && value !== null) {
      console.log(`  cell.value:     ${JSON.stringify(value).substring(0, 300)}`);
    }
    console.log();
  }
}

main().catch(console.error);
