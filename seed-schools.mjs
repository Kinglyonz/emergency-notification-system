import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

// Sample of PGCPS schools - starting with high schools and a few elementaries for testing
const schools = [
  // High Schools
  { name: "Academy for Health Sciences at PGCC", schoolType: "high", city: "Largo" },
  { name: "Bladensburg High School", schoolType: "high", city: "Bladensburg" },
  { name: "Bowie High School", schoolType: "high", city: "Bowie" },
  { name: "Central High School", schoolType: "high", city: "Capitol Heights" },
  { name: "Charles Herbert Flowers High School", schoolType: "high", city: "Springdale" },
  { name: "Crossland High School", schoolType: "high", city: "Temple Hills" },
  { name: "Dr. Henry A. Wise, Jr. High School", schoolType: "high", city: "Upper Marlboro" },
  { name: "DuVal High School", schoolType: "high", city: "Lanham" },
  { name: "Eleanor Roosevelt High School", schoolType: "high", city: "Greenbelt" },
  { name: "Fairmont Heights High School", schoolType: "high", city: "Capitol Heights" },
  { name: "Frederick Douglass High School", schoolType: "high", city: "Upper Marlboro" },
  { name: "Friendly High School", schoolType: "high", city: "Fort Washington" },
  { name: "Gwynn Park High School", schoolType: "high", city: "Brandywine" },
  { name: "High Point High School", schoolType: "high", city: "Beltsville" },
  { name: "International High School - Langley Park", schoolType: "high", city: "Hyattsville" },
  { name: "International High School - Largo", schoolType: "high", city: "Largo" },
  { name: "Largo High School", schoolType: "high", city: "Upper Marlboro" },
  { name: "Laurel High School", schoolType: "high", city: "Laurel" },
  { name: "Northwestern High School", schoolType: "high", city: "Hyattsville" },
  { name: "Oxon Hill High School", schoolType: "high", city: "Oxon Hill" },
  { name: "Parkdale High School", schoolType: "high", city: "Riverdale" },
  { name: "Potomac High School", schoolType: "high", city: "Oxon Hill" },
  { name: "Suitland High School", schoolType: "high", city: "Forestville" },
  { name: "Surrattsville High School", schoolType: "high", city: "Clinton" },

  // Middle Schools (sample)
  { name: "Benjamin Stoddert Middle School", schoolType: "middle", city: "Temple Hills" },
  { name: "Benjamin Tasker Middle School", schoolType: "middle", city: "Bowie" },
  { name: "Buck Lodge Middle School", schoolType: "middle", city: "Adelphi" },
  { name: "Greenbelt Middle School", schoolType: "middle", city: "Greenbelt" },
  { name: "Gwynn Park Middle School", schoolType: "middle", city: "Brandywine" },
  { name: "Hyattsville Middle School", schoolType: "middle", city: "Hyattsville" },
  { name: "Martin Luther King Jr. Middle School", schoolType: "middle", city: "Beltsville" },
  { name: "Oxon Hill Middle School", schoolType: "middle", city: "Oxon Hill" },

  // Elementary Schools (sample)
  { name: "Adelphi Elementary School", schoolType: "elementary", city: "Adelphi" },
  { name: "Allenwood Elementary School", schoolType: "elementary", city: "Temple Hills" },
  { name: "Apple Grove Elementary School", schoolType: "elementary", city: "Bowie" },
  { name: "Bowie Elementary School", schoolType: "elementary", city: "Bowie" },
  { name: "Greenbelt Elementary School", schoolType: "elementary", city: "Greenbelt" },
  { name: "Hyattsville Elementary School", schoolType: "elementary", city: "Hyattsville" },
  { name: "Laurel Elementary School", schoolType: "elementary", city: "Laurel" },
  { name: "Oxon Hill Elementary School", schoolType: "elementary", city: "Oxon Hill" },
];

async function seedSchools() {
  console.log('🌱 Seeding schools...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    let inserted = 0;
    let skipped = 0;

    for (const school of schools) {
      try {
        await connection.execute(
          `INSERT INTO schools (name, school_type, city) VALUES (?, ?, ?)`,
          [school.name, school.schoolType, school.city]
        );
        console.log(`✅ Added: ${school.name}`);
        inserted++;
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⏭️  Skipped (duplicate): ${school.name}`);
          skipped++;
        } else {
          throw error;
        }
      }
    }

    console.log(`\n🎉 Seeding completed!`);
    console.log(`   Inserted: ${inserted} schools`);
    console.log(`   Skipped: ${skipped} schools (already exist)`);
    console.log(`   Total: ${schools.length} schools processed\n`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedSchools().catch(console.error);
