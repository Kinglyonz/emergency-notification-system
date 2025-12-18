import { getDb } from '../db.js';
import { schools } from '../../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import * as fs from 'fs';
import * as path from 'path';

// RFC 4180 compliant CSV parser
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

async function fixSchoolCities() {
  console.log('Fixing school city data from CSV...');
  
  const db = await getDb();
  if (!db) {
    throw new Error('Database connection failed');
  }
  
  // Read CSV file
  const csvPath = '/home/ubuntu/Downloads/1zoYnOlSmJ5SElXkkJHy-ZChYPmtZ5zeL.csv';
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  // Skip header
  const dataLines = lines.slice(1);
  
  console.log(`Processing ${dataLines.length} schools from CSV...`);
  
  let updated = 0;
  let notFound = 0;
  
  for (const line of dataLines) {
    const columns = parseCSVLine(line);
    
    const schoolName = columns[0]?.trim();
    const address = columns[10]?.trim();
    const city = columns[11]?.trim();
    const zip = columns[12]?.trim();
    
    if (!schoolName || !city) {
      console.log(`⚠️  Skipping row with missing data: ${schoolName || 'unknown'}`);
      continue;
    }
    
    // Find school by name
    const existingSchools = await db.select().from(schools).where(eq(schools.name, schoolName));
    
    if (existingSchools.length === 0) {
      console.log(`⚠️  School not found in database: ${schoolName}`);
      notFound++;
      continue;
    }
    
    const school = existingSchools[0];
    
    // Update with correct city, address, and zip
    await db.update(schools)
      .set({
        city: city,
        address: address || school.address,
        zipCode: zip || school.zipCode,
      })
      .where(eq(schools.id, school.id));
    
    updated++;
    console.log(`✅ Updated: ${schoolName} → ${city}`);
  }
  
  console.log('\n=== Fix Summary ===');
  console.log(`Total processed: ${dataLines.length}`);
  console.log(`Successfully updated: ${updated}`);
  console.log(`Not found: ${notFound}`);
  console.log('\n✅ City data fix complete!');
}

fixSchoolCities()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error fixing school cities:', error);
    process.exit(1);
  });
