import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function seedDatabase() {
  console.log('🌱 Seeding Emergency Notification System database...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Step 1: Add Legislative Districts
    console.log('📍 Step 1: Adding legislative districts...');
    const districts = [
      { district_number: '21', district_name: 'District 21' },
      { district_number: '22', district_name: 'District 22' },
      { district_number: '23', district_name: 'District 23' },
      { district_number: '24', district_name: 'District 24' },
      { district_number: '25', district_name: 'District 25' },
      { district_number: '26', district_name: 'District 26' },
      { district_number: '27', district_name: 'District 27' },
      { district_number: '47', district_name: 'District 47' },
      { district_number: '30001', district_name: 'Test District' }, // For Test Demo School
    ];

    for (const district of districts) {
      await connection.execute(
        'INSERT IGNORE INTO legislative_districts (district_number, district_name) VALUES (?, ?)',
        [district.district_number, district.district_name]
      );
    }
    console.log(`✅ Added ${districts.length} legislative districts\n`);

    // Step 2: Add Municipalities
    console.log('📍 Step 2: Adding municipalities...');
    const municipalities = [
      { name: 'Bowie', municipality_type: 'city' },
      { name: 'College Park', municipality_type: 'city' },
      { name: 'Greenbelt', municipality_type: 'city' },
      { name: 'Hyattsville', municipality_type: 'city' },
      { name: 'Laurel', municipality_type: 'city' },
      { name: 'Bladensburg', municipality_type: 'town' },
    ];

    for (const municipality of municipalities) {
      await connection.execute(
        'INSERT IGNORE INTO municipalities (name, municipality_type) VALUES (?, ?)',
        [municipality.name, municipality.municipality_type]
      );
    }
    console.log(`✅ Added ${municipalities.length} municipalities\n`);

    // Get district and municipality IDs
    const [districtRows] = await connection.execute('SELECT id, district_number FROM legislative_districts');
    const districtMap = {};
    districtRows.forEach(d => {
      districtMap[d.district_number] = d.id;
    });

    const [municipalityRows] = await connection.execute('SELECT id, name FROM municipalities');
    const municipalityMap = {};
    municipalityRows.forEach(m => {
      municipalityMap[m.name] = m.id;
    });

    // Step 3: Add State Representatives
    console.log('📍 Step 3: Adding state representatives...');
    const representatives = [
      // District 21
      { name: 'James C. Rosapepe', email: 'jim.rosapepe@senate.maryland.gov', phone: '410-841-3141', type: 'state_senator', district: '21' },
      { name: 'Benjamin S. Barnes', email: 'ben.barnes@house.maryland.gov', phone: '410-841-3046', type: 'state_delegate', district: '21' },
      { name: 'Mary A. Lehman', email: 'mary.lehman@house.maryland.gov', phone: '410-841-3114', type: 'state_delegate', district: '21' },
      
      // District 22
      { name: 'Alonzo T. Washington', email: 'alonzo.washington@senate.maryland.gov', phone: '410-841-3155', type: 'state_senator', district: '22' },
      { name: 'Anne M. Healey', email: 'anne.healey@house.maryland.gov', phone: '410-841-3961', type: 'state_delegate', district: '22' },
      { name: 'Nicole A. Williams', email: 'nicole.williams@house.maryland.gov', phone: '410-841-3058', type: 'state_delegate', district: '22' },
      
      // District 23
      { name: 'Ronald L. Watson', email: 'ron.watson@senate.maryland.gov', phone: '410-841-3631', type: 'state_senator', district: '23' },
      { name: 'Adrian Boafo', email: 'adrian.boafo@house.maryland.gov', phone: '410-841-3101', type: 'state_delegate', district: '23' },
      { name: 'Marvin E. Holmes, Jr.', email: 'marvin.holmes@house.maryland.gov', phone: '410-841-3310', type: 'state_delegate', district: '23' },
      
      // District 24
      { name: 'Joanne C. Benson', email: 'joanne.benson@senate.maryland.gov', phone: '410-841-3148', type: 'state_senator', district: '24' },
      { name: 'Jazz M. Lewis', email: 'jazz.lewis@house.maryland.gov', phone: '410-841-3186', type: 'state_delegate', district: '24' },
      { name: 'Andrea Fletcher Harrison', email: 'andrea.harrison@house.maryland.gov', phone: '410-841-3370', type: 'state_delegate', district: '24' },
      
      // District 25
      { name: 'Melony G. Griffith', email: 'melony.griffith@senate.maryland.gov', phone: '410-841-3165', type: 'state_senator', district: '25' },
      { name: 'Kris Fair', email: 'kris.fair@house.maryland.gov', phone: '410-841-3801', type: 'state_delegate', district: '25' },
      { name: 'Karen Toles', email: 'karen.toles@house.maryland.gov', phone: '410-841-3246', type: 'state_delegate', district: '25' },
      
      // Test District for Test Demo School
      { name: 'Khalil Lyons (Test Senator)', email: 'khalil.lyons@orusgroup.com', phone: '555-0001', type: 'state_senator', district: '30001' },
      { name: 'Khalil Lyons (Test Delegate)', email: 'khalillyons@gmail.com', phone: '555-0002', type: 'state_delegate', district: '30001' },
      { name: 'Gavin Stokes (Test Delegate)', email: 'gavin_stokes@orusgroup.com', phone: '555-0003', type: 'state_delegate', district: '30001' },
    ];

    for (const rep of representatives) {
      const districtId = districtMap[rep.district];
      await connection.execute(
        'INSERT IGNORE INTO representatives (name, email, phone, type, legislative_district_id) VALUES (?, ?, ?, ?, ?)',
        [rep.name, rep.email, rep.phone, rep.type, districtId]
      );
    }
    console.log(`✅ Added ${representatives.length} representatives\n`);

    // Step 4: Add Sample Schools
    console.log('📍 Step 4: Adding sample schools...');
    const schools = [
      { name: 'Bowie High School', school_type: 'high', address: '15200 Annapolis Road', city: 'Bowie', zip_code: '20715', district: '23', municipality: 'Bowie' },
      { name: 'Benjamin Tasker Middle School', school_type: 'middle', address: '4901 Collington Road', city: 'Bowie', zip_code: '20716', district: '23', municipality: 'Bowie' },
      { name: 'College Park Elementary School', school_type: 'elementary', address: '5010 Greenbelt Road', city: 'College Park', zip_code: '20740', district: '22', municipality: 'College Park' },
      { name: 'Greenbelt Middle School', school_type: 'middle', address: '6301 Breezewood Drive', city: 'Greenbelt', zip_code: '20770', district: '22', municipality: 'Greenbelt' },
      { name: 'Northwestern High School', school_type: 'high', address: '7000 Adelphi Road', city: 'Hyattsville', zip_code: '20782', district: '21', municipality: 'Hyattsville' },
      { name: 'Test Demo School', school_type: 'elementary', address: '123 Test Street', city: 'Test City', zip_code: '00000', district: '30001', municipality: null },
    ];

    for (const school of schools) {
      const districtId = districtMap[school.district];
      const municipalityId = school.municipality ? municipalityMap[school.municipality] : null;
      
      await connection.execute(
        'INSERT IGNORE INTO schools (name, school_type, address, city, zip_code, legislative_district_id, municipality_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [school.name, school.school_type, school.address, school.city, school.zip_code, districtId, municipalityId]
      );
    }
    console.log(`✅ Added ${schools.length} schools\n`);

    // Step 5: Add Message Templates
    console.log('📍 Step 5: Adding message templates...');
    const templates = [
      {
        name: 'School Lockdown',
        subject: 'URGENT: School Lockdown in Effect',
        content: 'This is to inform you that [School Name] is currently under lockdown due to [reason]. All students and staff are safe and secure. We are working closely with local law enforcement. We will provide updates as the situation develops.\n\nPlease do not come to the school at this time. We will notify you when it is safe to do so.',
        category: 'emergency'
      },
      {
        name: 'Weather Emergency',
        subject: 'Weather Emergency: School Closure',
        content: 'Due to severe weather conditions, [School Name] will be closed on [date]. The safety of our students and staff is our top priority.\n\nAll after-school activities and events are also cancelled. We will resume normal operations when conditions improve.',
        category: 'weather'
      },
      {
        name: 'Safety Incident',
        subject: 'Safety Incident Notification',
        content: 'We are writing to inform you of a safety incident that occurred at [School Name] on [date]. All students and staff are safe.\n\n[Brief description of incident and actions taken]\n\nWe take the safety and security of our school community very seriously. If you have any questions or concerns, please contact us.',
        category: 'safety'
      },
      {
        name: 'General Announcement',
        subject: 'Important School Announcement',
        content: '[Your announcement here]\n\nThank you for your attention to this matter. If you have questions, please feel free to contact the school office.',
        category: 'general'
      }
    ];

    for (const template of templates) {
      await connection.execute(
        'INSERT IGNORE INTO messageTemplates (name, subject, content, category) VALUES (?, ?, ?, ?)',
        [template.name, template.subject, template.content, template.category]
      );
    }
    console.log(`✅ Added ${templates.length} message templates\n`);

    console.log('✅ Database seeded successfully!\n');
    console.log('Summary:');
    console.log(`  - ${districts.length} legislative districts`);
    console.log(`  - ${municipalities.length} municipalities`);
    console.log(`  - ${representatives.length} representatives`);
    console.log(`  - ${schools.length} schools`);
    console.log(`  - ${templates.length} message templates`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedDatabase().catch(console.error);
