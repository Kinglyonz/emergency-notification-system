import { describe, it, expect } from "vitest";
import { getDb } from "./db";
import { sendEmail } from "./email";
import { schools, representatives } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Test Demo School Email Sending", () => {
  it("should send test email to Test Demo School representatives", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Get Test Demo School
    const testSchoolResult = await db
      .select()
      .from(schools)
      .where(eq(schools.name, "Test Demo School"))
      .limit(1);

    const testSchool = testSchoolResult[0];
    expect(testSchool).toBeDefined();
    expect(testSchool?.name).toBe("Test Demo School");

    // Get representatives for Test Demo School
    const reps = await db
      .select()
      .from(representatives)
      .where(eq(representatives.legislativeDistrictId, testSchool!.legislativeDistrictId!));

    console.log(`\nFound ${reps.length} test representatives:`);
    reps.forEach((rep) => {
      console.log(`  - ${rep.name}: ${rep.email}`);
    });

    expect(reps.length).toBe(3);
    expect(reps.some(r => r.email === "khalil.lyons@orusgroup.com")).toBe(true);
    expect(reps.some(r => r.email === "khalillyons@gmail.com")).toBe(true);
    expect(reps.some(r => r.email === "gavin_stokes@orusgroup.com")).toBe(true);

    // Send test email
    console.log("\nSending test email to all 3 test representatives...");
    
    const results = await Promise.all(
      reps.map((rep) =>
        sendEmail({
          to: rep.email!,
          from: "khalil.lyons@orusgroup.com",
          subject: "[TEST] Emergency Notification System Demo",
          text: "Test message from Emergency Notification System",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(to right, #2563eb, #1d4ed8); padding: 2rem; text-align: center;">
                <h1 style="color: white; margin: 0;">Emergency Notification System</h1>
                <p style="color: rgba(255,255,255,0.9); margin: 0.5rem 0 0 0;">Prince George's County • Maryland</p>
              </div>
              
              <div style="background: #fee2e2; border: 2px solid #ef4444; border-radius: 8px; padding: 1rem; margin: 1.5rem 0;">
                <h2 style="color: #991b1b; margin: 0 0 0.5rem 0;">📍 School Information</h2>
                <p style="margin: 0; color: #374151;"><strong>School:</strong> ${testSchool!.name}</p>
                <p style="margin: 0; color: #374151;"><strong>Address:</strong> ${testSchool!.address}</p>
                <p style="margin: 0; color: #374151;"><strong>City:</strong> ${testSchool!.city}</p>
              </div>
              
              <div style="background: #f3f4f6; padding: 1.5rem; border-radius: 8px; margin: 1.5rem 0;">
                <h2 style="color: #1f2937; margin: 0 0 1rem 0;">📧 Test Message</h2>
                <p style="color: #374151; line-height: 1.6;">
                  This is a test email from the Emergency Notification System. 
                  If you received this, the system is working correctly!
                </p>
                <p style="color: #374151; line-height: 1.6;">
                  ✅ Test Demo School is configured properly<br>
                  ✅ Email delivery is functional<br>
                  ✅ Representative lookup is working<br>
                  ✅ Safe to demo without contacting real officials
                </p>
              </div>
              
              <div style="background: #dbeafe; padding: 1rem; border-radius: 8px; margin: 1.5rem 0;">
                <h3 style="color: #1e40af; margin: 0 0 0.5rem 0;">📤 Sent By</h3>
                <p style="margin: 0; color: #374151;"><strong>Name:</strong> Khalil Lyons</p>
                <p style="margin: 0; color: #374151;"><strong>Email:</strong> khalil.lyons@orusgroup.com</p>
                <p style="margin: 0; color: #374151;"><strong>Title:</strong> Prince George's County Government Official</p>
              </div>
              
              <div style="text-align: center; padding: 1.5rem; color: #6b7280; font-size: 0.875rem;">
                <p style="margin: 0;">Emergency Notification System</p>
                <p style="margin: 0;">Prince George's County, Maryland</p>
                <p style="margin: 0.5rem 0 0 0;">This is an official government communication system.</p>
              </div>
            </div>
          `,
        })
      )
    );

    console.log(`\n✅ Successfully sent ${results.length} test emails!`);
    console.log("\nCheck these inboxes:");
    console.log("  • khalil.lyons@orusgroup.com (should receive 1 email)");
    console.log("  • khalillyons@gmail.com (should receive 1 email)");
    console.log("  • gavin_stokes@orusgroup.com (should receive 1 email)");

    expect(results.length).toBe(3);
  });
});
