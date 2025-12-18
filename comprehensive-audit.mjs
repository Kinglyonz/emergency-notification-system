import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function comprehensiveAudit() {
  console.log('🔍 COMPREHENSIVE DATA AUDIT\n');
  console.log('='.repeat(60));

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // 1. Check for duplicate representatives
    console.log('\n1. CHECKING FOR DUPLICATE REPRESENTATIVES');
    console.log('-'.repeat(60));
    const [dupReps] = await connection.execute(`
      SELECT name, email, COUNT(*) as count, GROUP_CONCAT(id) as ids
      FROM representatives
      GROUP BY name, email
      HAVING count > 1
    `);
    
    if (dupReps.length === 0) {
      console.log('✅ No duplicate representatives found');
    } else {
      console.log(`❌ Found ${dupReps.length} duplicate representatives:`);
      dupReps.forEach(r => {
        console.log(`   - ${r.name} (${r.email}): ${r.count} times, IDs: ${r.ids}`);
      });
    }

    // 2. Check for representatives without district or municipality
    console.log('\n2. CHECKING FOR ORPHANED REPRESENTATIVES');
    console.log('-'.repeat(60));
    const [orphanedReps] = await connection.execute(`
      SELECT id, name, type, email
      FROM representatives
      WHERE legislative_district_id IS NULL AND municipality_id IS NULL
    `);
    
    if (orphanedReps.length === 0) {
      console.log('✅ All representatives are assigned to a district or municipality');
    } else {
      console.log(`❌ Found ${orphanedReps.length} representatives without assignment:`);
      orphanedReps.forEach(r => {
        console.log(`   - ID ${r.id}: ${r.name} (${r.type}) - ${r.email}`);
      });
    }

    // 3. Check for schools without district assignment
    console.log('\n3. CHECKING FOR SCHOOLS WITHOUT DISTRICTS');
    console.log('-'.repeat(60));
    const [noDistrictSchools] = await connection.execute(`
      SELECT id, name
      FROM schools
      WHERE legislative_district_id IS NULL
    `);
    
    if (noDistrictSchools.length === 0) {
      console.log('✅ All schools have legislative district assignments');
    } else {
      console.log(`❌ Found ${noDistrictSchools.length} schools without districts:`);
      noDistrictSchools.forEach(s => {
        console.log(`   - ${s.name}`);
      });
    }

    // 4. Verify representative counts per district
    console.log('\n4. REPRESENTATIVES PER DISTRICT');
    console.log('-'.repeat(60));
    const [repsByDistrict] = await connection.execute(`
      SELECT ld.district_number, COUNT(r.id) as rep_count,
             GROUP_CONCAT(r.name ORDER BY r.name SEPARATOR ' | ') as reps
      FROM legislative_districts ld
      LEFT JOIN representatives r ON r.legislative_district_id = ld.id
      GROUP BY ld.district_number
      ORDER BY ld.district_number
    `);
    
    repsByDistrict.forEach(d => {
      const status = d.rep_count >= 3 ? '✅' : '⚠️ ';
      console.log(`${status} District ${d.district_number}: ${d.rep_count} reps`);
      if (d.rep_count > 0 && d.rep_count <= 10) {
        const names = d.reps.split(' | ');
        names.forEach(name => console.log(`      - ${name}`));
      }
    });

    // 5. Check for representatives in wrong districts
    console.log('\n5. VERIFYING REPRESENTATIVE DISTRICT ASSIGNMENTS');
    console.log('-'.repeat(60));
    
    // Known correct assignments from Maryland General Assembly
    const knownAssignments = {
      'Jazz M. Lewis': '24',
      'Nicole A. Williams': '22',
      'Adrian Boafo': '23',
      'Anne M. Healey': '22',
      'Ashanti F. Martinez': '22'
    };
    
    for (const [name, correctDistrict] of Object.entries(knownAssignments)) {
      const [rep] = await connection.execute(`
        SELECT r.name, ld.district_number
        FROM representatives r
        LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
        WHERE r.name = ?
      `, [name]);
      
      if (rep.length === 0) {
        console.log(`⚠️  ${name}: Not found in database`);
      } else if (rep[0].district_number !== correctDistrict) {
        console.log(`❌ ${name}: In District ${rep[0].district_number}, should be ${correctDistrict}`);
      } else {
        console.log(`✅ ${name}: Correctly in District ${correctDistrict}`);
      }
    }

    // 6. Sample school tests
    console.log('\n6. SAMPLE SCHOOL REPRESENTATIVE LOOKUPS');
    console.log('-'.repeat(60));
    
    const testSchools = [
      'Benjamin Stoddert Middle School',
      'Apple Grove Elementary School',
      'Bowie High School',
      'Greenbelt Elementary School'
    ];
    
    for (const schoolName of testSchools) {
      const [school] = await connection.execute(`
        SELECT s.id, s.name, ld.district_number, m.name as municipality
        FROM schools s
        LEFT JOIN legislative_districts ld ON s.legislative_district_id = ld.id
        LEFT JOIN municipalities m ON s.municipality_id = m.id
        WHERE s.name = ?
      `, [schoolName]);
      
      if (school.length > 0) {
        const s = school[0];
        const [reps] = await connection.execute(`
          SELECT COUNT(*) as count
          FROM representatives r
          WHERE r.legislative_district_id = ? OR r.municipality_id = ?
        `, [s.id, s.id]);
        
        const location = s.municipality ? `District ${s.district_number} + ${s.municipality}` : `District ${s.district_number}`;
        console.log(`✅ ${schoolName}`);
        console.log(`   Location: ${location}`);
        console.log(`   Representatives: ${reps[0].count}`);
      }
    }

    // 7. Final summary
    console.log('\n7. SUMMARY STATISTICS');
    console.log('-'.repeat(60));
    const [schoolCount] = await connection.execute('SELECT COUNT(*) as count FROM schools');
    const [repCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    const [districtCount] = await connection.execute('SELECT COUNT(*) as count FROM legislative_districts');
    const [municipalityCount] = await connection.execute('SELECT COUNT(*) as count FROM municipalities');
    
    console.log(`Total Schools: ${schoolCount[0].count}`);
    console.log(`Total Representatives: ${repCount[0].count}`);
    console.log(`Total Legislative Districts: ${districtCount[0].count}`);
    console.log(`Total Municipalities: ${municipalityCount[0].count}`);

    console.log('\n' + '='.repeat(60));
    console.log('AUDIT COMPLETE');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Audit failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

comprehensiveAudit().catch(console.error);
