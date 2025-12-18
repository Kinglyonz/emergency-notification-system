import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function fixLookupBug() {
  console.log('🔧 Investigating and fixing representative lookup bug...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Test case: Benjamin Stoddert Middle School
    console.log('Test Case: Benjamin Stoddert Middle School');
    console.log('-'.repeat(60));
    
    const [school] = await connection.execute(`
      SELECT id, name, legislative_district_id, municipality_id
      FROM schools
      WHERE name = 'Benjamin Stoddert Middle School'
    `);
    
    if (school.length > 0) {
      const s = school[0];
      console.log(`School ID: ${s.id}`);
      console.log(`District ID: ${s.legislative_district_id}`);
      console.log(`Municipality ID: ${s.municipality_id}`);
      
      // Try the query that should work
      console.log('\nQuerying representatives with district_id =', s.legislative_district_id);
      const [reps] = await connection.execute(`
        SELECT r.id, r.name, r.type, r.legislative_district_id, r.municipality_id
        FROM representatives r
        WHERE r.legislative_district_id = ?
      `, [s.legislative_district_id]);
      
      console.log(`Found ${reps.length} representatives:`);
      reps.forEach(r => {
        console.log(`   - ${r.name} (${r.type})`);
      });
      
      // Check what district_id 3 actually is
      const [district] = await connection.execute(`
        SELECT id, district_number
        FROM legislative_districts
        WHERE id = ?
      `, [s.legislative_district_id]);
      
      if (district.length > 0) {
        console.log(`\nDistrict ID ${district[0].id} = District ${district[0].district_number}`);
      }
    }

    // Check all schools and their representative counts
    console.log('\n\nAll Schools Representative Counts:');
    console.log('-'.repeat(60));
    
    const [allSchools] = await connection.execute(`
      SELECT s.name, s.legislative_district_id, s.municipality_id,
             ld.district_number,
             (SELECT COUNT(*) FROM representatives r 
              WHERE r.legislative_district_id = s.legislative_district_id 
                 OR r.municipality_id = s.municipality_id) as rep_count
      FROM schools s
      LEFT JOIN legislative_districts ld ON s.legislative_district_id = ld.id
      ORDER BY rep_count DESC, s.name
    `);
    
    allSchools.forEach(s => {
      const status = s.rep_count > 0 ? '✅' : '❌';
      console.log(`${status} ${s.name} (District ${s.district_number}): ${s.rep_count} reps`);
    });

    // Check if the issue is with how we're querying
    console.log('\n\nDiagnosing the query issue...');
    const [districtReps] = await connection.execute(`
      SELECT ld.id, ld.district_number, COUNT(r.id) as rep_count
      FROM legislative_districts ld
      LEFT JOIN representatives r ON r.legislative_district_id = ld.id
      GROUP BY ld.id, ld.district_number
      ORDER BY ld.district_number
    `);
    
    console.log('\nRepresentatives by district_id:');
    districtReps.forEach(d => {
      console.log(`   District ${d.district_number} (ID ${d.id}): ${d.rep_count} reps`);
    });

  } catch (error) {
    console.error('❌ Investigation failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

fixLookupBug().catch(console.error);
