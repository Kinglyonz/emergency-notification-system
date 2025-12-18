import { describe, it, expect } from 'vitest';
import { sendEmail } from './email';

describe('SendGrid Email Integration', () => {
  it('should send a test email with updated template', async () => {
    const fromEmail = process.env.SENDGRID_FROM_EMAIL;
    
    expect(fromEmail).toBeDefined();
    expect(fromEmail).toBe('khalil.lyons@orusgroup.com');

    // Build test email with new template format
    const testHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px; font-weight: bold;">Emergency Notification System</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Prince George's County Public Schools</p>
        </div>
        <div style="background: #f3f4f6; padding: 15px; border-left: 4px solid #ef4444;">
          <p style="margin: 0; font-weight: bold; color: #991b1b; font-size: 16px;">📍 SCHOOL AFFECTED</p>
          <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold; color: #1f2937;">Test School</p>
          <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">123 Test St, Test City, MD</p>
        </div>
        <div style="padding: 20px; background: white;">
          <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 20px;">Test Emergency Notification</h2>
          <div style="white-space: pre-wrap; line-height: 1.8; color: #374151; font-size: 15px;">This is a test of the updated email template with sender and school information.</div>
        </div>
        <div style="background: #f9fafb; padding: 15px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; font-weight: bold; color: #374151; font-size: 14px;">📧 SENT BY</p>
          <p style="margin: 5px 0 0 0; color: #1f2937; font-size: 15px;">Khalil Lyons</p>
          <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 13px;">khalil.lyons@orusgroup.com</p>
          <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 13px; font-style: italic;">Prince George's County Government Official</p>
        </div>
        <div style="background: #1f2937; color: #9ca3af; padding: 15px; border-radius: 0 0 8px 8px; text-align: center;">
          <p style="margin: 0; font-size: 12px;">This is an official notification from the Prince George's County Emergency Notification System.</p>
        </div>
      </div>
    `;

    // Send test email
    const result = await sendEmail({
      to: fromEmail!,
      from: fromEmail!,
      subject: '[PGCPS Emergency] Test - Updated Email Template',
      text: 'This is a test of the updated email template.',
      html: testHtml,
    });

    expect(result).toBe(true);
  }, 15000); // 15 second timeout for email sending
});
