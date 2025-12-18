import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function fixDuplicates() {
  console.log('🔧 Fixing duplicate representatives...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // First, let's see how many representatives we have
    const [beforeCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    console.log(`Before cleanup: ${beforeCount[0].count} representatives\n`);

    // Delete duplicates, keeping only the one with the lowest ID
    console.log('Removing duplicates...');
    
    await connection.execute(`
      DELETE r1 FROM representatives r1
      INNER JOIN representatives r2 
      WHERE r1.id > r2.id 
        AND r1.name = r2.name 
        AND r1.email = r2.email 
        AND r1.type = r2.type
        AND (
          (r1.legislative_district_id = r2.legislative_district_id OR (r1.legislative_district_id IS NULL AND r2.legislative_district_id IS NULL))
          AND
          (r1.municipality_id = r2.municipality_id OR (r1.municipality_id IS NULL AND r2.municipality_id IS NULL))
        )
    `);

    const [afterCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    console.log(`\n✅ After cleanup: ${afterCount[0].count} representatives`);
    console.log(`   Removed ${beforeCount[0].count - afterCount[0].count} duplicates\n`);

    // Verify no duplicates remain
    const [remaining] = await connection.execute(`
      SELECT name, email, type, COUNT(*) as count 
      FROM representatives 
      GROUP BY name, email, type 
      HAVING count > 1
    `);

    if (remaining.length > 0) {
      console.log(`⚠️  Still have ${remaining.length} duplicates remaining:`);
      remaining.forEach(r => console.log(`   - ${r.name} (${r.count} times)`));
    } else {
      console.log('✅ No duplicates remaining!\n');
    }

    // Show final counts by district
    console.log('Final representative counts by district:');
    const [byDistrict] = await connection.execute(`
      SELECT ld.district_number, COUNT(r.id) as rep_count
      FROM legislative_districts ld
      LEFT JOIN representatives r ON r.legislative_district_id = ld.id
      GROUP BY ld.district_number
      ORDER BY ld.district_number
    `);
    
    byDistrict.forEach(d => {
      console.log(`   District ${d.district_number}: ${d.rep_count} reps`);
    });

    console.log('\nFinal representative counts by municipality:');
    const [byMunicipality] = await connection.execute(`
      SELECT m.name, COUNT(r.id) as rep_count
      FROM municipalities m
      LEFT JOIN representatives r ON r.municipality_id = m.id
      GROUP BY m.name
      HAVING rep_count > 0
      ORDER BY m.name
    `);
    
    byMunicipality.forEach(m => {
      console.log(`   ${m.name}: ${m.rep_count} reps`);
    });

  } catch (error) {
    console.error('❌ Fix failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

fixDuplicates().catch(console.error);
