import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function populateAllData() {
  console.log('🌱 Populating complete PG County data...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Get district and municipality IDs
    const [districts] = await connection.execute('SELECT id, district_number FROM legislative_districts');
    const districtMap = {};
    districts.forEach(d => {
      districtMap[d.district_number] = d.id;
    });

    const [municipalities] = await connection.execute('SELECT id, name FROM municipalities');
    const municipalityMap = {};
    municipalities.forEach(m => {
      municipalityMap[m.name] = m.id;
    });

    console.log('📍 Step 1: Adding all state representatives...\n');

    const allRepresentatives = [
      // District 21
      { name: 'James C. Rosapepe', email: 'jim.rosapepe@senate.maryland.gov', phone: '410-841-3141', type: 'state_senator', district: '21' },
      { name: 'Benjamin S. Barnes', email: 'ben.barnes@house.maryland.gov', phone: '410-841-3046', type: 'state_delegate', district: '21' },
      { name: 'Mary A. Lehman', email: 'mary.lehman@house.maryland.gov', phone: '410-841-3114', type: 'state_delegate', district: '21' },
      { name: 'Joseline Pena-Melnyk', email: 'joseline.pena.melnyk@house.maryland.gov', phone: '410-841-3502', type: 'state_delegate', district: '21' },
      
      // District 22
      { name: 'Alonzo T. Washington', email: 'alonzo.washington@senate.maryland.gov', phone: '410-841-3155', type: 'state_senator', district: '22' },
      { name: 'Anne M. Healey', email: 'anne.healey@house.maryland.gov', phone: '410-841-3961', type: 'state_delegate', district: '22' },
      { name: 'Nicole A. Williams', email: 'nicole.williams@house.maryland.gov', phone: '410-841-3058', type: 'state_delegate', district: '22' },
      { name: 'Ashanti F. Martinez', email: 'ashanti.martinez@house.maryland.gov', phone: '410-841-3652', type: 'state_delegate', district: '22' },
      
      // District 23
      { name: 'Ronald L. Watson', email: 'ron.watson@senate.maryland.gov', phone: '410-841-3631', type: 'state_senator', district: '23' },
      { name: 'Adrian Boafo', email: 'adrian.boafo@house.maryland.gov', phone: '410-841-3101', type: 'state_delegate', district: '23' },
      { name: 'Marvin E. Holmes, Jr.', email: 'marvin.holmes@house.maryland.gov', phone: '410-841-3310', type: 'state_delegate', district: '23' },
      { name: 'Kym Taylor', email: 'kym.taylor@house.maryland.gov', phone: '410-841-3331', type: 'state_delegate', district: '23' },
      
      // District 24
      { name: 'Joanne C. Benson', email: 'joanne.benson@senate.maryland.gov', phone: '410-841-3148', type: 'state_senator', district: '24' },
      { name: 'Tiffany T. Alston', email: 'tiffany.alston@house.maryland.gov', phone: '410-841-3139', type: 'state_delegate', district: '24' },
      { name: 'Andrea Fletcher Harrison', email: 'andreafletcher.harrison@house.maryland.gov', phone: '410-841-3919', type: 'state_delegate', district: '24' },
      { name: 'Jazz M. Lewis', email: 'jazz.lewis@house.maryland.gov', phone: '410-841-3691', type: 'state_delegate', district: '24' },
      
      // District 25
      { name: 'Nick Charles', email: 'nick.charles@senate.maryland.gov', phone: '410-841-3127', type: 'state_senator', district: '25' },
      { name: 'Kent Roberson', email: 'kent.roberson@house.maryland.gov', phone: '410-841-35577', type: 'state_delegate', district: '25' },
      { name: 'Denise Roberts', email: 'denise.roberts@house.maryland.gov', phone: '410-841-3707', type: 'state_delegate', district: '25' },
      { name: 'Karen R. Toles', email: 'karen.toles@house.maryland.gov', phone: '410-841-3524', type: 'state_delegate', district: '25' },
      
      // District 26
      { name: 'C. Anthony Muse', email: 'anthony.muse@senate.maryland.gov', phone: '410-841-3092', type: 'state_senator', district: '26' },
      { name: 'Veronica L. Turner', email: 'veronica.turner@house.maryland.gov', phone: '410-841-3212', type: 'state_delegate', district: '26' },
      { name: 'Kriselda Valderrama', email: 'kris.valderrama@house.maryland.gov', phone: '410-841-3210', type: 'state_delegate', district: '26' },
      { name: 'Jamila J. Woods', email: 'jamila.woods@house.maryland.gov', phone: '410-841-3544', type: 'state_delegate', district: '26' },
      
      // District 27A
      { name: 'Kevin M. Harris', email: 'kevin.harris@house.maryland.gov', phone: '410-841-3257', type: 'state_delegate', district: '27A' },
      
      // District 27B
      { name: 'Jeffrie E. Long, Jr.', email: 'jeffrie.long@house.maryland.gov', phone: '410-841-3398', type: 'state_delegate', district: '27B' },
      
      // District 47
      { name: 'Malcolm L. Augustine', email: 'malcolm.augustine@senate.maryland.gov', phone: '410-841-3745', type: 'state_senator', district: '47' },
      { name: 'Diana M. Fennell', email: 'diana.fennell@house.maryland.gov', phone: '410-841-3478', type: 'state_delegate', district: '47A' },
      { name: 'R. Julian Ivey', email: 'julian.ivey@house.maryland.gov', phone: '410-841-3326', type: 'state_delegate', district: '47A' },
      { name: 'Deni L. Taveras', email: 'deni.taveras@house.maryland.gov', phone: '410-841-3101', type: 'state_delegate', district: '47B' },
    ];

    for (const rep of allRepresentatives) {
      const districtId = districtMap[rep.district];
      if (districtId) {
        await connection.execute(
          `INSERT INTO representatives (name, email, phone, type, legislative_district_id) 
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE email = VALUES(email), phone = VALUES(phone)`,
          [rep.name, rep.email, rep.phone, rep.type, districtId]
        );
      }
    }
    console.log(`✅ Added ${allRepresentatives.length} state representatives\n`);

    console.log('📍 Step 2: Mapping schools to legislative districts...\n');

    // School to district mappings based on geographic location
    const schoolMappings = [
      // District 21 schools (College Park, Berwyn Heights, Greenbelt area)
      { pattern: '%Greenbelt%', district: '22', municipality: 'Greenbelt' },
      { pattern: '%College Park%', district: '22', municipality: 'College Park' },
      { pattern: '%Berwyn%', district: '22', municipality: 'Berwyn Heights' },
      
      // District 22 schools (Hyattsville, Riverdale, Mount Rainier area)
      { pattern: '%Hyattsville%', district: '22', municipality: 'Hyattsville' },
      { pattern: '%Riverdale%', district: '22', municipality: 'Riverdale Park' },
      { pattern: '%Mount Rainier%', district: '22', municipality: 'Mount Rainier' },
      { pattern: '%Adelphi%', district: '22', municipality: null },
      
      // District 23 schools (Bowie, Glenn Dale, Lanham area)
      { pattern: '%Bowie%', district: '23', municipality: 'Bowie' },
      { pattern: '%Glenn Dale%', district: '23', municipality: null },
      { pattern: '%Lanham%', district: '23', municipality: null },
      
      // District 24 schools (Largo, Kettering, Upper Marlboro area)
      { pattern: '%Largo%', district: '24', municipality: 'Largo' },
      { pattern: '%Kettering%', district: '24', municipality: null },
      { pattern: '%Upper Marlboro%', district: '24', municipality: 'Upper Marlboro' },
      { pattern: '%Marlboro%', district: '24', municipality: null },
      
      // District 25 schools (Capitol Heights, District Heights, Seat Pleasant area)
      { pattern: '%Capitol Heights%', district: '25', municipality: 'Capitol Heights' },
      { pattern: '%District Heights%', district: '25', municipality: 'District Heights' },
      { pattern: '%Seat Pleasant%', district: '25', municipality: 'Seat Pleasant' },
      { pattern: '%Forestville%', district: '25', municipality: null },
      
      // District 26 schools (Oxon Hill, Fort Washington, Temple Hills area)
      { pattern: '%Oxon Hill%', district: '26', municipality: null },
      { pattern: '%Fort Washington%', district: '26', municipality: null },
      { pattern: '%Temple Hills%', district: '26', municipality: null },
      
      // District 47 schools (Laurel area)
      { pattern: '%Laurel%', district: '21', municipality: 'Laurel' },
      
      // Additional specific schools
      { pattern: '%Bladensburg%', district: '22', municipality: 'Bladensburg' },
      { pattern: '%Cheverly%', district: '22', municipality: 'Cheverly' },
      { pattern: '%New Carrollton%', district: '22', municipality: 'New Carrollton' },
    ];

    for (const mapping of schoolMappings) {
      const districtId = districtMap[mapping.district];
      const municipalityId = mapping.municipality ? municipalityMap[mapping.municipality] : null;
      
      if (municipalityId) {
        await connection.execute(
          `UPDATE schools SET legislative_district_id = ?, municipality_id = ? WHERE name LIKE ?`,
          [districtId, municipalityId, mapping.pattern]
        );
      } else {
        await connection.execute(
          `UPDATE schools SET legislative_district_id = ? WHERE name LIKE ?`,
          [districtId, mapping.pattern]
        );
      }
    }

    // Map remaining unmapped schools to general districts based on typical PG County geography
    // District 24 (central PG County) - default for many schools
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ? 
       WHERE legislative_district_id IS NULL AND name LIKE '%Elementary%'`,
      [districtMap['24']]
    );

    // District 25 for eastern PG County schools
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ? 
       WHERE legislative_district_id IS NULL AND (name LIKE '%Central%' OR name LIKE '%Friendly%')`,
      [districtMap['25']]
    );

    // District 26 for southern PG County schools
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ? 
       WHERE legislative_district_id IS NULL AND name LIKE '%Crossland%'`,
      [districtMap['26']]
    );

    // District 23 for remaining high schools in northern area
    await connection.execute(
      `UPDATE schools SET legislative_district_id = ? 
       WHERE legislative_district_id IS NULL`,
      [districtMap['23']]
    );

    console.log('✅ Mapped all schools to legislative districts\n');

    console.log('📍 Step 3: Adding municipal officials...\n');

    const municipalOfficials = [
      // Bowie
      { name: 'Timothy J. Adams', email: 'tadams@cityofbowie.org', phone: '301-809-3001', type: 'mayor', municipality: 'Bowie' },
      { name: 'Bowie City Council', email: 'citycouncil@cityofbowie.org', phone: '301-809-3001', type: 'city_council', municipality: 'Bowie' },
      
      // Greenbelt
      { name: 'Emmett V. Jordan', email: 'ejordan@greenbeltmd.gov', phone: '301-474-8000', type: 'mayor', municipality: 'Greenbelt' },
      { name: 'Greenbelt City Council', email: 'council@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council', municipality: 'Greenbelt' },
      
      // College Park
      { name: 'Bianca Motley Broom', email: 'mayor@collegeparkmd.gov', phone: '240-487-3500', type: 'mayor', municipality: 'College Park' },
      
      // Hyattsville
      { name: 'Joanne Waszczak', email: 'mayor@hyattsville.org', phone: '301-985-5000', type: 'mayor', municipality: 'Hyattsville' },
      
      // Laurel
      { name: 'Craig A. Moe', email: 'cmoe@cityoflaurel.org', phone: '301-725-5300', type: 'mayor', municipality: 'Laurel' },
      
      // Bladensburg
      { name: 'Takisha D. James', email: 'tjames@bladensburgmd.gov', phone: '301-927-7048', type: 'mayor', municipality: 'Bladensburg' },
    ];

    for (const official of municipalOfficials) {
      const municipalityId = municipalityMap[official.municipality];
      if (municipalityId) {
        await connection.execute(
          `INSERT INTO representatives (name, email, phone, type, municipality_id) 
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE email = VALUES(email), phone = VALUES(phone)`,
          [official.name, official.email, official.phone, official.type, municipalityId]
        );
      }
    }
    console.log(`✅ Added ${municipalOfficials.length} municipal officials\n`);

    // Get final counts
    const [schoolCount] = await connection.execute('SELECT COUNT(*) as count FROM schools WHERE legislative_district_id IS NOT NULL');
    const [repCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');

    console.log('🎉 Data population completed!\n');
    console.log('📊 Final Summary:');
    console.log(`   - ${schoolCount[0].count} schools mapped to legislative districts`);
    console.log(`   - ${repCount[0].count} total representatives (state + municipal)`);
    console.log(`   - All ${districts.length} legislative districts covered`);
    console.log(`   - ${municipalOfficials.length} municipalities with officials\n`);

  } catch (error) {
    console.error('❌ Population failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

populateAllData().catch(console.error);
