import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function auditData() {
  console.log('🔍 Auditing database for duplicates and issues...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Check for duplicate representatives
    console.log('1. Checking for duplicate representatives...');
    const [duplicates] = await connection.execute(`
      SELECT name, email, type, COUNT(*) as count 
      FROM representatives 
      GROUP BY name, email, type 
      HAVING count > 1
    `);
    
    if (duplicates.length > 0) {
      console.log(`❌ Found ${duplicates.length} duplicate representatives:`);
      duplicates.forEach(d => {
        console.log(`   - ${d.name} (${d.type}) - ${d.email} [${d.count} times]`);
      });
    } else {
      console.log('✅ No duplicate representatives found\n');
    }

    // Check representatives by district
    console.log('2. Checking representatives by district...');
    const [byDistrict] = await connection.execute(`
      SELECT ld.district_number, COUNT(r.id) as rep_count, 
             GROUP_CONCAT(DISTINCT r.name ORDER BY r.name SEPARATOR ', ') as reps
      FROM legislative_districts ld
      LEFT JOIN representatives r ON r.legislative_district_id = ld.id
      GROUP BY ld.district_number
      ORDER BY ld.district_number
    `);
    
    console.log('\nRepresentatives per district:');
    byDistrict.forEach(d => {
      console.log(`   District ${d.district_number}: ${d.rep_count} reps`);
      if (d.rep_count > 0) {
        console.log(`      ${d.reps}`);
      }
    });

    // Check representatives by municipality
    console.log('\n3. Checking representatives by municipality...');
    const [byMunicipality] = await connection.execute(`
      SELECT m.name, COUNT(r.id) as rep_count,
             GROUP_CONCAT(DISTINCT r.name ORDER BY r.name SEPARATOR ', ') as reps
      FROM municipalities m
      LEFT JOIN representatives r ON r.municipality_id = m.id
      GROUP BY m.name
      HAVING rep_count > 0
      ORDER BY m.name
    `);
    
    console.log('\nRepresentatives per municipality:');
    byMunicipality.forEach(m => {
      console.log(`   ${m.name}: ${m.rep_count} reps`);
      console.log(`      ${m.reps}`);
    });

    // Check schools without districts
    console.log('\n4. Checking schools without legislative districts...');
    const [noDistrict] = await connection.execute(`
      SELECT name, type FROM schools WHERE legislative_district_id IS NULL
    `);
    
    if (noDistrict.length > 0) {
      console.log(`❌ Found ${noDistrict.length} schools without districts:`);
      noDistrict.forEach(s => console.log(`   - ${s.name} (${s.type})`));
    } else {
      console.log('✅ All schools have legislative districts assigned\n');
    }

    // Sample test: Check what reps a few schools would get
    console.log('5. Sample school lookups...');
    const testSchools = ['Bowie High School', 'Bladensburg High School', 'Greenbelt Elementary School', 'Laurel High School'];
    
    for (const schoolName of testSchools) {
      const [school] = await connection.execute(
        'SELECT id, name, legislative_district_id, municipality_id FROM schools WHERE name = ?',
        [schoolName]
      );
      
      if (school.length > 0) {
        const s = school[0];
        const [reps] = await connection.execute(`
          SELECT r.name, r.type, r.email,
                 ld.district_number as district,
                 m.name as municipality
          FROM representatives r
          LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
          LEFT JOIN municipalities m ON r.municipality_id = m.id
          WHERE r.legislative_district_id = ? OR r.municipality_id = ?
        `, [s.legislative_district_id, s.municipality_id]);
        
        console.log(`\n   ${schoolName}:`);
        console.log(`   - District: ${s.legislative_district_id}, Municipality: ${s.municipality_id}`);
        console.log(`   - ${reps.length} representatives:`);
        reps.forEach(r => {
          const location = r.district ? `District ${r.district}` : r.municipality;
          console.log(`      * ${r.name} (${r.type}) - ${location}`);
        });
      }
    }

    // Get total counts
    console.log('\n6. Summary Statistics:');
    const [schoolCount] = await connection.execute('SELECT COUNT(*) as count FROM schools');
    const [repCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    const [districtCount] = await connection.execute('SELECT COUNT(*) as count FROM legislative_districts');
    const [municipalityCount] = await connection.execute('SELECT COUNT(*) as count FROM municipalities');
    
    console.log(`   - Total Schools: ${schoolCount[0].count}`);
    console.log(`   - Total Representatives: ${repCount[0].count}`);
    console.log(`   - Total Legislative Districts: ${districtCount[0].count}`);
    console.log(`   - Total Municipalities: ${municipalityCount[0].count}`);

  } catch (error) {
    console.error('❌ Audit failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

auditData().catch(console.error);
