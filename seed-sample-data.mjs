import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function seedSampleData() {
  console.log('🌱 Seeding sample data for demonstration...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Get district IDs
    const [districts] = await connection.execute('SELECT id, district_number FROM legislative_districts');
    const districtMap = {};
    districts.forEach(d => {
      districtMap[d.district_number] = d.id;
    });

    // Get municipality IDs
    const [municipalities] = await connection.execute('SELECT id, name FROM municipalities');
    const municipalityMap = {};
    municipalities.forEach(m => {
      municipalityMap[m.name] = m.id;
    });

    console.log('📍 Linking schools to legislative districts and municipalities...\n');

    // Link Bowie schools to District 23 and Bowie municipality
    const bowieDistrictId = districtMap['23'];
    const bowieMunicipalityId = municipalityMap['Bowie'];
    
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ?, municipality_id = ? WHERE name LIKE '%Bowie%'`,
      [bowieDistrictId, bowieMunicipalityId]
    );
    console.log('✅ Linked Bowie schools to District 23 and Bowie municipality');

    // Link Greenbelt schools to District 22 and Greenbelt municipality
    const greenbeltDistrictId = districtMap['22'];
    const greenbeltMunicipalityId = municipalityMap['Greenbelt'];
    
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ?, municipality_id = ? WHERE name LIKE '%Greenbelt%'`,
      [greenbeltDistrictId, greenbeltMunicipalityId]
    );
    console.log('✅ Linked Greenbelt schools to District 22 and Greenbelt municipality');

    // Link Hyattsville schools to District 22 and Hyattsville municipality
    const hyattsvilleDistrictId = districtMap['22'];
    const hyattsvilleMunicipalityId = municipalityMap['Hyattsville'];
    
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ?, municipality_id = ? WHERE name LIKE '%Hyattsville%'`,
      [hyattsvilleDistrictId, hyattsvilleMunicipalityId]
    );
    console.log('✅ Linked Hyattsville schools to District 22 and Hyattsville municipality');

    // Link Laurel schools to District 21 and Laurel municipality
    const laurelDistrictId = districtMap['21'];
    const laurelMunicipalityId = municipalityMap['Laurel'];
    
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ?, municipality_id = ? WHERE name LIKE '%Laurel%'`,
      [laurelDistrictId, laurelMunicipalityId]
    );
    console.log('✅ Linked Laurel schools to District 21 and Laurel municipality');

    // Link Oxon Hill schools to District 26 (no municipality - unincorporated area)
    const oxonHillDistrictId = districtMap['26'];
    
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ? WHERE name LIKE '%Oxon Hill%'`,
      [oxonHillDistrictId]
    );
    console.log('✅ Linked Oxon Hill schools to District 26 (unincorporated area)');

    console.log('\n👥 Adding sample representatives...\n');

    // Add representatives for District 23 (Bowie area)
    const district23Reps = [
      {
        name: 'Cheryl Kagan',
        email: 'cheryl.kagan@senate.state.md.us',
        phone: '410-841-3134',
        type: 'state_senator',
        legislative_district_id: bowieDistrictId
      },
      {
        name: 'Marvin E. Holmes Jr.',
        email: 'marvin.holmes@house.state.md.us',
        phone: '410-841-3510',
        type: 'state_delegate',
        legislative_district_id: bowieDistrictId
      },
      {
        name: 'Jazz M. Lewis',
        email: 'jazz.lewis@house.state.md.us',
        phone: '410-841-3502',
        type: 'state_delegate',
        legislative_district_id: bowieDistrictId
      }
    ];

    for (const rep of district23Reps) {
      await connection.execute(
        `INSERT INTO representatives (name, email, phone, type, legislative_district_id) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [rep.name, rep.email, rep.phone, rep.type, rep.legislative_district_id]
      );
    }
    console.log('✅ Added 3 representatives for District 23');

    // Add Bowie municipal officials
    const bowieMunicipalReps = [
      {
        name: 'Timothy J. Adams',
        email: 'tadams@cityofbowie.org',
        phone: '301-809-3001',
        type: 'mayor',
        municipality_id: bowieMunicipalityId
      },
      {
        name: 'Bowie City Council',
        email: 'citycouncil@cityofbowie.org',
        phone: '301-809-3001',
        type: 'city_council',
        municipality_id: bowieMunicipalityId
      }
    ];

    for (const rep of bowieMunicipalReps) {
      await connection.execute(
        `INSERT INTO representatives (name, email, phone, type, municipality_id) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [rep.name, rep.email, rep.phone, rep.type, rep.municipality_id]
      );
    }
    console.log('✅ Added 2 municipal officials for Bowie');

    // Add representatives for District 22 (Greenbelt/Hyattsville area)
    const district22Reps = [
      {
        name: 'Paul G. Pinsky',
        email: 'paul.pinsky@senate.state.md.us',
        phone: '410-841-3155',
        type: 'state_senator',
        legislative_district_id: greenbeltDistrictId
      },
      {
        name: 'Nicole A. Williams',
        email: 'nicole.williams@house.state.md.us',
        phone: '410-841-3350',
        type: 'state_delegate',
        legislative_district_id: greenbeltDistrictId
      }
    ];

    for (const rep of district22Reps) {
      await connection.execute(
        `INSERT INTO representatives (name, email, phone, type, legislative_district_id) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [rep.name, rep.email, rep.phone, rep.type, rep.legislative_district_id]
      );
    }
    console.log('✅ Added 2 representatives for District 22');

    // Add Greenbelt municipal officials
    const greenbeltMunicipalReps = [
      {
        name: 'Emmett V. Jordan',
        email: 'ejordan@greenbeltmd.gov',
        phone: '301-474-8000',
        type: 'mayor',
        municipality_id: greenbeltMunicipalityId
      }
    ];

    for (const rep of greenbeltMunicipalReps) {
      await connection.execute(
        `INSERT INTO representatives (name, email, phone, type, municipality_id) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [rep.name, rep.email, rep.phone, rep.type, rep.municipality_id]
      );
    }
    console.log('✅ Added 1 municipal official for Greenbelt');

    console.log('\n🎉 Sample data seeding completed!');
    console.log('\n📊 Summary:');
    console.log('   - Linked 5 school groups to legislative districts');
    console.log('   - Added 8 sample representatives (state + municipal)');
    console.log('   - Ready to test with Bowie, Greenbelt, Hyattsville, Laurel, and Oxon Hill schools\n');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedSampleData().catch(console.error);
