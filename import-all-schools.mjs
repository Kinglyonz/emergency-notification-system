import { readFileSync } from 'fs';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { schools, legislativeDistricts, municipalities } from './drizzle/schema.js';
import { eq } from 'drizzle-orm';

const csvPath = '/home/ubuntu/Downloads/1zoYnOlSmJ5SElXkkJHy-ZChYPmtZ5zeL.csv';

// Create database connection
const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

// Parse CSV file
const csvContent = readFileSync(csvPath, 'utf-8');
const lines = csvContent.split('\n').filter(line => line.trim());
const header = lines[0];
const rows = lines.slice(1);

console.log(`Found ${rows.length} schools in CSV file`);

// Get all legislative districts and municipalities for mapping
const allDistricts = await db.select().from(legislativeDistricts);
const allMunicipalities = await db.select().from(municipalities);

console.log(`Found ${allDistricts.length} legislative districts`);
console.log(`Found ${allMunicipalities.length} municipalities`);

// City to municipality mapping
const cityToMunicipality = {};
allMunicipalities.forEach(m => {
  cityToMunicipality[m.name.toLowerCase()] = m.id;
  // Add common variations
  if (m.name === 'Bowie') cityToMunicipality['bowie'] = m.id;
  if (m.name === 'College Park') {
    cityToMunicipality['college park'] = m.id;
    cityToMunicipality['collegepk'] = m.id;
  }
  if (m.name === 'Greenbelt') cityToMunicipality['greenbelt'] = m.id;
  if (m.name === 'Hyattsville') cityToMunicipality['hyattsville'] = m.id;
  if (m.name === 'Laurel') cityToMunicipality['laurel'] = m.id;
});

// City to legislative district mapping (based on geographic location in PG County)
const cityToDistrict = {
  'aafb': 21, // Andrews Air Force Base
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
let updated = 0;
let skipped = 0;

for (const row of rows) {
  // Parse CSV row (handle quoted fields with commas)
  const fields = [];
  let currentField = '';
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      fields.push(currentField.trim());
      currentField = '';
    } else {
      currentField += char;
    }
  }
  fields.push(currentField.trim());

  const [
    name,
    type,
    grades,
    principal,
    email,
    phone,
    startTime,
    endTime,
    area,
    address,
    city,
    zip,
    colors,
    areaName,
    coordinator,
    uniform,
    code,
    schoolId,
    oldId,
    website
  ] = fields;

  if (!name || !city) {
    console.log(`Skipping row with missing name or city: ${name}`);
    skipped++;
    continue;
  }

  // Map city to municipality
  const cityLower = city.toLowerCase().trim();
  const municipalityId = cityToMunicipality[cityLower] || null;

  // Map city to legislative district
  const districtNumber = cityToDistrict[cityLower] || 23; // Default to 23
  const district = allDistricts.find(d => d.number === districtNumber);
  const legislativeDistrictId = district ? district.id : null;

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
  } else if (typeLower.includes('special') || typeLower.includes('dedicated')) {
    schoolType = 'specialty';
  }

  try {
    // Insert new school (database is empty, no need to check for existing)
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
    console.error(`Error processing ${name}:`);
    console.error(`  Full error:`, error);
    console.error(`  Data: name=${name}, type=${schoolType}, city=${city}, zip=${zip}`);
    skipped++;
  }
}

console.log(`\n=== Import Complete ===`);
console.log(`Imported: ${imported} new schools`);
console.log(`Updated: ${updated} existing schools`);
console.log(`Skipped: ${skipped} schools`);
console.log(`Total: ${imported + updated} schools in database`);

process.exit(0);
