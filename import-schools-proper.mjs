import { readFileSync } from 'fs';
import { parse } from 'csv-parse/sync';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { schools, legislativeDistricts, municipalities } from './drizzle/schema.js';
import { eq } from 'drizzle-orm';

const csvPath = '/home/ubuntu/Downloads/1zoYnOlSmJ5SElXkkJHy-ZChYPmtZ5zeL.csv';

// Create database connection
const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

// Parse CSV file properly
const csvContent = readFileSync(csvPath, 'utf-8');
const records = parse(csvContent, {
  columns: true,
  skip_empty_lines: true,
  relax_column_count: true,
});

console.log(`Found ${records.length} schools in CSV`);

// Get all legislative districts and municipalities
const allDistricts = await db.select().from(legislativeDistricts);
const allMunicipalities = await db.select().from(municipalities);

// Create lookup maps
const cityToMunicipality = {};
allMunicipalities.forEach(m => {
  if (m.name === 'Bowie') cityToMunicipality['bowie'] = m.id;
  if (m.name === 'College Park') cityToMunicipality['college park'] = m.id;
  if (m.name === 'Greenbelt') cityToMunicipality['greenbelt'] = m.id;
  if (m.name === 'Hyattsville') cityToMunicipality['hyattsville'] = m.id;
  if (m.name === 'Laurel') cityToMunicipality['laurel'] = m.id;
});

// City to legislative district mapping
const cityToDistrict = {
  'aafb': 21,
  'accokeek': 27,
  'adelphi': 22,
  'baden': 27,
  'beltsville': 21,
  'berwyn heights': 22,
  'bladensburg': 47,
  'bowie': 23,
  'brandywine': 27,
  'capitol heights': 47,
  'cheltenham': 27,
  'cheverly': 47,
  'clinton': 27,
  'college park': 21,
  'district heights': 47,
  'forestville': 25,
  'fort washington': 27,
  'glenarden': 22,
  'glenn dale': 23,
  'greenbelt': 22,
  'hyattsville': 22,
  'landover': 22,
  'landover hills': 22,
  'lanham': 22,
  'largo': 25,
  'laurel': 21,
  'mitchellville': 25,
  'morningside': 27,
  'mount rainier': 47,
  'new carrollton': 22,
  'oxon hill': 27,
  'riverdale': 22,
  'riverdale park': 22,
  'seabrook': 22,
  'seat pleasant': 47,
  'springdale': 25,
  'suitland': 27,
  'takoma park': 20,
  'temple hills': 27,
  'upper marlboro': 23,
};

let imported = 0;
let skipped = 0;

for (const record of records) {
  const name = record['School']?.trim();
  const type = record['Type']?.trim() || '';
  const grades = record['Grades']?.trim() || '';
  const address = record['Address']?.trim() || '';
  const city = record['City']?.trim() || '';
  const zip = record['Zip']?.trim() || '';

  if (!name || !city) {
    console.log(`Skipping row with missing name or city: ${name || '(no name)'}`);
    skipped++;
    continue;
  }

  // Determine school type
  let schoolType = 'elementary';
  const typeLower = type.toLowerCase();
  
  if (typeLower.includes('high') || grades.includes('9') || grades.includes('12')) {
    schoolType = 'high';
  } else if (typeLower.includes('middle') || grades.includes('6 to 8')) {
    schoolType = 'middle';
  } else if (typeLower.includes('academy')) {
    schoolType = 'academy';
  } else if (typeLower.includes('charter')) {
    schoolType = 'charter';
  } else if (typeLower.includes('special') || typeLower.includes('dedicated') || typeLower.includes('center')) {
    schoolType = 'specialty';
  }

  // Get legislative district
  const cityLower = city.toLowerCase();
  const districtNumber = cityToDistrict[cityLower] || 23;
  const district = allDistricts.find(d => d.number === districtNumber);
  const legislativeDistrictId = district ? district.id : null;

  // Get municipality
  const municipalityId = cityToMunicipality[cityLower] || null;

  try {
    await db.insert(schools).values({
      name,
      address: address || '',
      city: city || '',
      zipCode: zip || '',
      schoolType,
      municipalityId,
      legislativeDistrictId,
    });
    imported++;
    if (imported % 20 === 0) {
      console.log(`Imported ${imported} schools...`);
    }
  } catch (error) {
    console.error(`Error importing ${name}:`);
    console.error(`  Error: ${error.message}`);
    console.error(`  Data: type=${schoolType}, address=${address}, city=${city}, zip=${zip}`);
    skipped++;
  }
}

await connection.end();

console.log(`\n=== Import Complete ===`);
console.log(`Imported: ${imported} schools`);
console.log(`Skipped: ${skipped} schools`);
console.log(`Total: ${imported} schools in database`);
