import { getDb } from "../db";
import { schools, legislativeDistricts, representatives } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

async function createTestSchool() {
  const db = await getDb();
  if (!db) {
    console.error("Failed to connect to database");
    process.exit(1);
  }
  
  console.log("Creating Test Demo School with safe test representatives...\n");
  
  // Step 1: Create Test Legislative District
  console.log("1. Creating test legislative district...");
  const [testDistrict] = await db.insert(legislativeDistricts).values({
    districtNumber: "TEST",
    districtName: "Test District (Demo Only)"
  });
  
  const testDistrictId = testDistrict.insertId;
  console.log(`   ✓ Created: Test District (ID: ${testDistrictId})\n`);
  
  // Step 2: Create Test Representatives
  console.log("2. Creating test representatives...");
  
  // Test Senator
  const [testSenator] = await db.insert(representatives).values({
    name: "Khalil Lyons (Test Senator)",
    email: "khalil.lyons@orusgroup.com",
    phone: "(555) 123-4567",
    type: "state_senator",
    legislativeDistrictId: testDistrictId
  });
  
  console.log(`   ✓ Created: Khalil Lyons (Test Senator) - khalil.lyons@orusgroup.com`);
  
  // Test Delegate 1
  const [testDelegate1] = await db.insert(representatives).values({
    name: "Khalil Lyons (Test Delegate)",
    email: "khalillyons@gmail.com",
    phone: "(555) 234-5678",
    type: "state_delegate",
    legislativeDistrictId: testDistrictId
  });
  
  console.log(`   ✓ Created: Khalil Lyons (Test Delegate) - khalillyons@gmail.com`);
  
  // Test Delegate 2
  const [testDelegate2] = await db.insert(representatives).values({
    name: "Gavin Stokes (Test Delegate)",
    email: "gavin_stokes@orusgroup.com",
    phone: "(555) 345-6789",
    type: "state_delegate",
    legislativeDistrictId: testDistrictId
  });
  
  console.log(`   ✓ Created: Gavin Stokes (Test Delegate) - gavin_stokes@orusgroup.com\n`);
  
  // Step 3: Create Test Demo School
  console.log("3. Creating Test Demo School...");
  const [testSchool] = await db.insert(schools).values({
    name: "Test Demo School",
    schoolType: "elementary",
    address: "123 Test Street",
    city: "Test City",
    zipCode: "20000",
    legislativeDistrictId: testDistrictId,
    municipalityId: null
  });
  
  const testSchoolId = testSchool.insertId;
  console.log(`   ✓ Created school: Test Demo School (ID: ${testSchoolId})\n`);
  
  // Summary
  console.log("=" .repeat(60));
  console.log("✅ TEST DEMO SCHOOL SETUP COMPLETE!");
  console.log("=" .repeat(60));
  console.log("\n📋 DEMO INSTRUCTIONS:");
  console.log("1. Go to Compose page");
  console.log("2. Select 'Test Demo School' from dropdown");
  console.log("3. Write your test message");
  console.log("4. Click Send");
  console.log("\n📧 Emails will be sent to:");
  console.log("   • khalil.lyons@orusgroup.com (Test Senator)");
  console.log("   • khalillyons@gmail.com (Test Delegate)");
  console.log("   • gavin_stokes@orusgroup.com (Test Delegate)");
  console.log("\n⚠️  NO REAL GOVERNMENT OFFICIALS WILL BE CONTACTED!");
  console.log("=" .repeat(60));
  
  process.exit(0);
}

createTestSchool().catch((error) => {
  console.error("Error creating test school:", error);
  process.exit(1);
});
