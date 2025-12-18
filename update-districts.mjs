import mysql from "mysql2/promise";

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
  ssl: { rejectUnauthorized: false },
};

// Prince George's County school district names
const districtNames = {
  1: "Beltsville",
  2: "Bladensburg",
  3: "Bowie",
  4: "Brandywine",
  5: "Chillum",
  6: "Collington",
  7: "Deanwood",
  8: "Forestville",
  9: "Greenbelt",
};

async function updateDistricts() {
  let connection;
  try {
    connection = await mysql.createConnection(config);

    console.log("Updating district names...");

    for (const [districtNumber, districtName] of Object.entries(districtNames)) {
      await connection.execute(
        "UPDATE school_districts SET district_name = ? WHERE district_number = ?",
        [districtName, parseInt(districtNumber)]
      );
      console.log(`✓ Updated District ${districtNumber}: ${districtName}`);
    }

    console.log("✓ All district names updated successfully!");
  } catch (error) {
    console.error("Error updating districts:", error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateDistricts();
