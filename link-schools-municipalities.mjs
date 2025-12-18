import { drizzle } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import mysql from 'mysql2/promise';
import * as schema from './drizzle/schema.js';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { schema, mode: 'default' });

console.log('Linking schools to municipalities...\n');

try {
  // Get all municipalities
  const municipalities = await db.select().from(schema.municipalities);
  console.log(`Found ${municipalities.length} municipalities\n`);
  
  // Get all schools
  const schools = await db.select().from(schema.schools);
  console.log(`Found ${schools.length} schools\n`);
  
  let linkedCount = 0;
  let alreadyLinkedCount = 0;
  let unmatchedCount = 0;
  
  for (const school of schools) {
    if (school.municipalityId) {
      alreadyLinkedCount++;
      continue;
    }
    
    if (!school.city) {
      console.log(`⚠ School "${school.name}" has no city`);
      unmatchedCount++;
      continue;
    }
    
    // Try to find matching municipality
    // Normalize city names for matching
    const schoolCity = school.city.trim().toLowerCase();
    const match = municipalities.find(m => {
      const muniName = m.name.toLowerCase();
      return schoolCity.includes(muniName) || muniName.includes(schoolCity);
    });
    
    if (match) {
      await db.update(schema.schools)
        .set({ municipalityId: match.id })
        .where(eq(schema.schools.id, school.id));
      console.log(`✓ Linked "${school.name}" (${school.city}) → ${match.name}`);
      linkedCount++;
    } else {
      console.log(`⚠ No municipality match for "${school.name}" in ${school.city}`);
      unmatchedCount++;
    }
  }
  
  console.log(`\n✅ School-Municipality linking completed!`);
  console.log(`  Already linked: ${alreadyLinkedCount}`);
  console.log(`  Newly linked: ${linkedCount}`);
  console.log(`  Unmatched: ${unmatchedCount}`);
  console.log(`  Total schools: ${schools.length}`);
  
} catch (error) {
  console.error('❌ Error linking schools:', error);
  throw error;
} finally {
  await connection.end();
}
