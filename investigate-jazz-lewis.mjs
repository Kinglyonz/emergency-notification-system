import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function investigate() {
  console.log('🔍 Investigating Jazz M. Lewis appearing in multiple schools...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Find Jazz M. Lewis in the database
    console.log('1. Finding Jazz M. Lewis in representatives table:');
    const [jazzRecords] = await connection.execute(`
      SELECT r.id, r.name, r.type, r.email, r.phone,
             ld.district_number as district, m.name as municipality
      FROM representatives r
      LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
      LEFT JOIN municipalities m ON r.municipality_id = m.id
      WHERE r.name LIKE '%Jazz%Lewis%'
    `);
    
    console.log(`Found ${jazzRecords.length} record(s):`);
    jazzRecords.forEach(r => {
      console.log(`   - ID: ${r.id}, District: ${r.district || 'N/A'}, Municipality: ${r.municipality || 'N/A'}`);
      console.log(`     Email: ${r.email}, Phone: ${r.phone}`);
    });

    // Check Benjamin Stoddert Middle School
    console.log('\n2. Checking Benjamin Stoddert Middle School:');
    const [stoddert] = await connection.execute(`
      SELECT s.id, s.name, s.legislative_district_id, s.municipality_id,
             ld.district_number
      FROM schools s
      LEFT JOIN legislative_districts ld ON s.legislative_district_id = ld.id
      WHERE s.name LIKE '%Stoddert%'
    `);
    
    if (stoddert.length > 0) {
      const school = stoddert[0];
      console.log(`   School: ${school.name}`);
      console.log(`   District ID: ${school.legislative_district_id}, District Number: ${school.district_number}`);
      console.log(`   Municipality ID: ${school.municipality_id}`);
      
      // Get all reps for this school
      const [stoddertReps] = await connection.execute(`
        SELECT r.name, r.type, ld.district_number
        FROM representatives r
        LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
        WHERE r.legislative_district_id = ? OR r.municipality_id = ?
        ORDER BY r.name
      `, [school.legislative_district_id, school.municipality_id]);
      
      console.log(`   Representatives (${stoddertReps.length}):`);
      stoddertReps.forEach(r => {
        console.log(`      - ${r.name} (${r.type}) - District ${r.district_number || 'Municipal'}`);
      });
    }

    // Check Apple Grove Elementary School
    console.log('\n3. Checking Apple Grove Elementary School:');
    const [appleGrove] = await connection.execute(`
      SELECT s.id, s.name, s.legislative_district_id, s.municipality_id,
             ld.district_number
      FROM schools s
      LEFT JOIN legislative_districts ld ON s.legislative_district_id = ld.id
      WHERE s.name LIKE '%Apple Grove%'
    `);
    
    if (appleGrove.length > 0) {
      const school = appleGrove[0];
      console.log(`   School: ${school.name}`);
      console.log(`   District ID: ${school.legislative_district_id}, District Number: ${school.district_number}`);
      console.log(`   Municipality ID: ${school.municipality_id}`);
      
      // Get all reps for this school
      const [appleGroveReps] = await connection.execute(`
        SELECT r.name, r.type, ld.district_number
        FROM representatives r
        LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
        WHERE r.legislative_district_id = ? OR r.municipality_id = ?
        ORDER BY r.name
      `, [school.legislative_district_id, school.municipality_id]);
      
      console.log(`   Representatives (${appleGroveReps.length}):`);
      appleGroveReps.forEach(r => {
        console.log(`      - ${r.name} (${r.type}) - District ${r.district_number || 'Municipal'}`);
      });
    }

    // Check all districts Jazz M. Lewis is assigned to
    console.log('\n4. Summary:');
    if (jazzRecords.length === 1) {
      console.log(`   ✅ Jazz M. Lewis appears only ONCE in the database (District ${jazzRecords[0].district})`);
      console.log(`   ℹ️  If both schools show Jazz M. Lewis, they are both in District ${jazzRecords[0].district}`);
      console.log(`   This is CORRECT - representatives serve ALL schools in their district`);
    } else if (jazzRecords.length > 1) {
      console.log(`   ❌ Jazz M. Lewis appears ${jazzRecords.length} times - this is a duplicate!`);
    } else {
      console.log(`   ❌ Jazz M. Lewis not found in database`);
    }

  } catch (error) {
    console.error('❌ Investigation failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

investigate().catch(console.error);
