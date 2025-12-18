import fs from "fs";
import mysql from "mysql2/promise";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is not set");
  process.exit(1);
}

// Parse the database URL
const url = new URL(DATABASE_URL);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  port: url.port || 3306,
  ssl: "REQUIRED",
};

async function seedDatabase() {
  let connection;
  try {
    // Create connection with SSL enabled
    connection = await mysql.createConnection({
      ...config,
      ssl: { rejectUnauthorized: false },
    });

    // Read the JSON file
    const jsonPath = path.join(__dirname, "prince_georges_county_reps.json");
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

    console.log("Starting database seed...");

    // Clear existing data
    await connection.execute("DELETE FROM message_recipients");
    await connection.execute("DELETE FROM messages");
    await connection.execute("DELETE FROM representatives");
    await connection.execute("DELETE FROM school_districts");

    // Insert school districts and representatives
    for (const districtData of jsonData) {
      const districtNumber = parseInt(districtData.school_district_id);

      // Insert school district
      const boardMember = districtData.school_board_member;
      const boardMemberName = boardMember ? boardMember.name : null;

      // Check if district already exists
      const [existingDistrict] = await connection.execute(
        "SELECT id FROM school_districts WHERE district_number = ?",
        [districtNumber]
      );

      let districtId;
      if (existingDistrict.length > 0) {
        districtId = existingDistrict[0].id;
      } else {
        await connection.execute(
          "INSERT INTO school_districts (district_number, district_name) VALUES (?, ?)",
          [districtNumber, `School District ${districtNumber}`]
        );

        const [districtResult] = await connection.execute(
          "SELECT id FROM school_districts WHERE district_number = ?",
          [districtNumber]
        );
        districtId = districtResult[0].id;
      }



      // Insert school board member
      if (boardMember) {
        await connection.execute(
          "INSERT INTO representatives (name, email, phone, type, district_id) VALUES (?, ?, ?, ?, ?)",
          [
            boardMember.name,
            boardMember.email || null,
            boardMember.phone || null,
            boardMember.type,
            districtId,
          ]
        );
      }

      // Insert other representatives (County Council, State Senators, State Delegates)
      for (const rep of districtData.representatives) {
        await connection.execute(
          "INSERT INTO representatives (name, email, phone, type, district_id) VALUES (?, ?, ?, ?, ?)",
          [
            rep.name,
            rep.email || null,
            rep.phone || null,
            rep.type,
            districtId,
          ]
        );
      }

      console.log(`✓ Seeded District ${districtNumber} with ${districtData.representatives.length + (boardMember ? 1 : 0)} representatives`);
    }

    console.log("✓ Database seed completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedDatabase();
