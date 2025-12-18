import { getDb } from '../db.js';
import { schools } from '../../drizzle/schema.js';
import { sql } from 'drizzle-orm';

async function removeDuplicateSchools() {
  console.log('Removing duplicate schools...');
  
  const db = await getDb();
  if (!db) {
    throw new Error('Database connection failed');
  }
  
  // Get all schools
  const allSchools = await db.select().from(schools);
  console.log(`Total schools before cleanup: ${allSchools.length}`);
  
  // Group by name
  const schoolsByName = new Map<string, typeof allSchools>();
  for (const school of allSchools) {
    if (!schoolsByName.has(school.name)) {
      schoolsByName.set(school.name, []);
    }
    schoolsByName.get(school.name)!.push(school);
  }
  
  let duplicatesRemoved = 0;
  
  // For each group, keep only the one with the most complete data
  for (const [name, duplicates] of Array.from(schoolsByName.entries())) {
    if (duplicates.length <= 1) continue;
    
    console.log(`\nFound ${duplicates.length} copies of "${name}"`);
    
    // Sort by: has legislative_district_id, has municipality_id, has city (not street name), newest id
    duplicates.sort((a: any, b: any) => {
      // Prefer schools with legislative district assigned
      if (a.legislativeDistrictId && !b.legislativeDistrictId) return -1;
      if (!a.legislativeDistrictId && b.legislativeDistrictId) return 1;
      
      // Prefer schools with municipality assigned
      if (a.municipalityId && !b.municipalityId) return -1;
      if (!a.municipalityId && b.municipalityId) return 1;
      
      // Prefer schools with proper city names (not street addresses)
      const aHasProperCity = a.city && !a.city.includes('Road') && !a.city.includes('Street') && !a.city.includes('Avenue') && !a.city.includes('Drive') && !a.city.includes('Lane');
      const bHasProperCity = b.city && !b.city.includes('Road') && !b.city.includes('Street') && !b.city.includes('Avenue') && !b.city.includes('Drive') && !b.city.includes('Lane');
      
      if (aHasProperCity && !bHasProperCity) return -1;
      if (!aHasProperCity && bHasProperCity) return 1;
      
      // Prefer newer records (higher ID)
      return b.id - a.id;
    });
    
    // Keep the first (best) one, delete the rest
    const toKeep = duplicates[0];
    const toDelete = duplicates.slice(1);
    
    console.log(`  Keeping: ID ${toKeep.id}, city: "${toKeep.city}", district: ${toKeep.legislativeDistrictId || 'none'}`);
    
    for (const school of toDelete) {
      console.log(`  Deleting: ID ${school.id}, city: "${school.city}", district: ${school.legislativeDistrictId || 'none'}`);
      await db.delete(schools).where(sql`id = ${school.id}`);
      duplicatesRemoved++;
    }
  }
  
  // Get final count
  const remainingSchools = await db.select().from(schools);
  
  console.log('\n=== Cleanup Summary ===');
  console.log(`Schools before: ${allSchools.length}`);
  console.log(`Duplicates removed: ${duplicatesRemoved}`);
  console.log(`Schools remaining: ${remainingSchools.length}`);
  console.log('\n✅ Duplicate removal complete!');
}

removeDuplicateSchools()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error removing duplicates:', error);
    process.exit(1);
  });
