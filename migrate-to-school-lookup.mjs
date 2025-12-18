import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function migrate() {
  console.log('🔄 Starting migration to school-based lookup system...\n');

  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection);

  try {
    // Create schools table
    console.log('📚 Creating schools table...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        school_type ENUM('elementary', 'middle', 'high', 'academy', 'charter', 'specialty') NOT NULL,
        address TEXT,
        city VARCHAR(100),
        zip_code VARCHAR(10),
        legislative_district_id INT,
        municipality_id INT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
      )
    `);
    console.log('✅ Schools table created\n');

    // Create legislative_districts table
    console.log('🏛️  Creating legislative_districts table...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS legislative_districts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        district_number VARCHAR(10) NOT NULL UNIQUE,
        district_name VARCHAR(255),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
      )
    `);
    console.log('✅ Legislative districts table created\n');

    // Create municipalities table
    console.log('🏙️  Creating municipalities table...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS municipalities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        municipality_type ENUM('city', 'town') DEFAULT 'city' NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
      )
    `);
    console.log('✅ Municipalities table created\n');

    // Add new columns to messages table
    console.log('💬 Updating messages table...');
    await connection.execute(`
      ALTER TABLE messages 
      ADD COLUMN IF NOT EXISTS school_id INT
    `).catch(err => {
      if (!err.message.includes('Duplicate column')) throw err;
      console.log('   school_id column already exists');
    });
    console.log('✅ Messages table updated\n');

    // Add new columns to representatives table
    console.log('👥 Updating representatives table...');
    
    // Update the type enum to include new values
    await connection.execute(`
      ALTER TABLE representatives 
      MODIFY COLUMN type ENUM('school_board', 'county_council', 'state_senator', 'state_delegate', 'mayor', 'city_council', 'School Board', 'County Council', 'State Senator', 'State Delegate') NOT NULL
    `).catch(err => {
      console.log('   Type enum update skipped (may already be updated)');
    });

    await connection.execute(`
      ALTER TABLE representatives 
      ADD COLUMN IF NOT EXISTS legislative_district_id INT
    `).catch(err => {
      if (!err.message.includes('Duplicate column')) throw err;
      console.log('   legislative_district_id column already exists');
    });

    await connection.execute(`
      ALTER TABLE representatives 
      ADD COLUMN IF NOT EXISTS municipality_id INT
    `).catch(err => {
      if (!err.message.includes('Duplicate column')) throw err;
      console.log('   municipality_id column already exists');
    });
    console.log('✅ Representatives table updated\n');

    // Seed legislative districts
    console.log('🌱 Seeding legislative districts...');
    const districts = ['21', '22', '23', '24', '25', '26', '27', '27A', '27B', '47', '47A', '47B'];
    for (const districtNum of districts) {
      await connection.execute(
        `INSERT IGNORE INTO legislative_districts (district_number, district_name) VALUES (?, ?)`,
        [districtNum, `District ${districtNum}`]
      );
    }
    console.log(`✅ Seeded ${districts.length} legislative districts\n`);

    // Seed municipalities
    console.log('🌱 Seeding municipalities...');
    const municipalities = [
      'Berwyn Heights', 'Bladensburg', 'Bowie', 'Brentwood', 'Capitol Heights',
      'Cheverly', 'College Park', 'Colmar Manor', 'Cottage City', 'District Heights',
      'Eagle Harbor', 'Edmonston', 'Fairmount Heights', 'Forest Heights', 'Glenarden',
      'Greenbelt', 'Hyattsville', 'Landover Hills', 'Laurel', 'Morningside',
      'Mount Rainier', 'New Carrollton', 'North Brentwood', 'Riverdale Park',
      'Seat Pleasant', 'University Park', 'Upper Marlboro'
    ];
    for (const municipality of municipalities) {
      await connection.execute(
        `INSERT IGNORE INTO municipalities (name, municipality_type) VALUES (?, 'city')`,
        [municipality]
      );
    }
    console.log(`✅ Seeded ${municipalities.length} municipalities\n`);

    console.log('🎉 Migration completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Populate schools table with PGCPS schools');
    console.log('   2. Update representatives to link to legislative districts');
    console.log('   3. Update frontend to use school-based lookup\n');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

migrate().catch(console.error);
