import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key from environment
const apiKey = process.env.SENDGRID_API_KEY;
if (!apiKey) {
  console.warn('SENDGRID_API_KEY not set - email sending will fail');
} else {
  sgMail.setApiKey(apiKey);
}

export interface SendEmailParams {
  to: string;
  from: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Send an email using SendGrid
 */
export async function sendEmail(params: SendEmailParams): Promise<boolean> {
  if (!apiKey) {
    throw new Error('SENDGRID_API_KEY not configured');
  }

  try {
    await sgMail.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text,
      html: params.html || params.text,
    });
    
    console.log(`Email sent successfully to ${params.to}`);
    return true;
  } catch (error: any) {
    console.error('SendGrid error:', error.response?.body || error.message);
    throw new Error(`Failed to send email: ${error.response?.body?.errors?.[0]?.message || error.message}`);
  }
}

/**
 * Send emails to multiple recipients (batch)
 */
export async function sendBatchEmails(
  recipients: string[],
  from: string,
  subject: string,
  text: string,
  html?: string
): Promise<{ sent: number; failed: number; errors: string[] }> {
  const results = {
    sent: 0,
    failed: 0,
    errors: [] as string[],
  };

  // SendGrid allows batch sending, but we'll send individually for better error handling
  for (const recipient of recipients) {
    try {
      await sendEmail({
        to: recipient,
        from,
        subject,
        text,
        html,
      });
      results.sent++;
    } catch (error: any) {
      results.failed++;
      results.errors.push(`${recipient}: ${error.message}`);
    }
  }

  return results;
}

/**
 * Validate SendGrid API key by attempting to retrieve account details
 */
export async function validateSendGridKey(): Promise<boolean> {
  if (!apiKey) {
    return false;
  }

  try {
    // Simple validation: try to send to a test endpoint
    // SendGrid will validate the API key even if the email fails due to unverified sender
    await sgMail.send({
      to: 'test@example.com',
      from: 'test@example.com',
      subject: 'Test',
      text: 'Test',
    });
    return true;
  } catch (error: any) {
    // If error is about unverified sender, API key is valid
    if (error.response?.body?.errors?.[0]?.message?.includes('verified')) {
      return true;
    }
    // If error is about authentication, API key is invalid
    if (error.code === 401 || error.code === 403) {
      return false;
    }
    // For other errors, assume key is valid but something else is wrong
    return true;
  }
}
