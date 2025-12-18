import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { 
  getAllSchools, 
  getSchoolById,
  getRepresentativesBySchool, 
  getAllLegislativeDistricts,
  getAllMunicipalities,
  createMessage, 
  getUserMessages, 
  getMessageById,
  getMessageStats,
  createMessageRecipients,
  getMessageRecipients,
  getAllTemplates,
  getTemplateById,
  getMessagesForExport
} from "./db";
import { sendBatchEmails } from "./email";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Schools router - NEW
  schools: router({
    list: publicProcedure.query(async () => {
      return await getAllSchools();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getSchoolById(input.id);
      }),
    getRepresentatives: publicProcedure
      .input(z.object({ schoolId: z.number() }))
      .query(async ({ input }) => {
        return await getRepresentativesBySchool(input.schoolId);
      }),
  }),

  // Legislative districts router - NEW
  legislativeDistricts: router({
    list: publicProcedure.query(async () => {
      return await getAllLegislativeDistricts();
    }),
  }),

  // Municipalities router - NEW
  municipalities: router({
    list: publicProcedure.query(async () => {
      return await getAllMunicipalities();
    }),
  }),

  // Messages router
  messages: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserMessages(ctx.user.id);
    }),
    stats: protectedProcedure.query(async ({ ctx }) => {
      return await getMessageStats(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getMessageById(input.id);
      }),
    getRecipients: protectedProcedure
      .input(z.object({ messageId: z.number() }))
      .query(async ({ input }) => {
        return await getMessageRecipients(input.messageId);
      }),
    export: protectedProcedure.query(async ({ ctx }) => {
      return await getMessagesForExport(ctx.user.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          schoolId: z.number(), // Changed from districtId to schoolId
          subject: z.string().min(1).max(255),
          content: z.string().min(1),
          messageType: z.enum(["email", "sms"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const result = await createMessage({
          userId: ctx.user.id,
          schoolId: input.schoolId, // Changed from districtId to schoolId
          subject: input.subject,
          content: input.content,
          messageType: input.messageType,
          status: "draft",
        });
        return result;
      }),
    sendEmail: protectedProcedure
      .input(
        z.object({
          schoolId: z.number(),
          subject: z.string().min(1).max(255),
          content: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Get representatives for the school
        const representatives = await getRepresentativesBySchool(input.schoolId);
        
        if (representatives.length === 0) {
          throw new Error('No representatives found for this school');
        }

        // Get school details
        const school = await getSchoolById(input.schoolId);
        if (!school) {
          throw new Error('School not found');
        }

        // Extract email addresses
        const emailAddresses = representatives
          .map(rep => rep.email)
          .filter((email): email is string => !!email);

        if (emailAddresses.length === 0) {
          throw new Error('No email addresses found for representatives');
        }

        // Get sender email from environment
        const fromEmail = process.env.SENDGRID_FROM_EMAIL;
        if (!fromEmail) {
          throw new Error('SENDGRID_FROM_EMAIL not configured');
        }

        // Build email HTML with sender and school information
        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <!-- Header with official branding -->
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px; font-weight: bold;">Emergency Notification System</h1>
              <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Prince George's County Public Schools</p>
            </div>

            <!-- School Information -->
            <div style="background: #f3f4f6; padding: 15px; border-left: 4px solid #ef4444;">
              <p style="margin: 0; font-weight: bold; color: #991b1b; font-size: 16px;">📍 SCHOOL AFFECTED</p>
              <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold; color: #1f2937;">${school.name}</p>
              ${school.address ? `<p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">${school.address}${school.city ? `, ${school.city}, MD` : ''}</p>` : ''}
            </div>

            <!-- Message Subject -->
            <div style="padding: 20px; background: white;">
              <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">${input.subject}</h2>
              
              <!-- Message Content -->
              <div style="white-space: pre-wrap; line-height: 1.8; color: #374151; font-size: 15px;">${input.content}</div>
            </div>

            <!-- Sender Information -->
            <div style="background: #f9fafb; padding: 15px; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-weight: bold; color: #374151; font-size: 14px;">📧 SENT BY</p>
              <p style="margin: 5px 0 0 0; color: #1f2937; font-size: 15px;">${ctx.user.name}</p>
              <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 13px;">${ctx.user.email}</p>
              <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 13px; font-style: italic;">Prince George's County Government Official</p>
            </div>

            <!-- Footer -->
            <div style="background: #1f2937; color: #9ca3af; padding: 15px; border-radius: 0 0 8px 8px; text-align: center;">
              <p style="margin: 0; font-size: 12px;">This is an official notification from the Prince George's County Emergency Notification System.</p>
              <p style="margin: 5px 0 0 0; font-size: 11px;">For questions or follow-up, please contact the sender directly.</p>
            </div>
          </div>
        `;

        // Send emails
        const results = await sendBatchEmails(
          emailAddresses,
          fromEmail,
          `[PGCPS Emergency] ${input.subject}`,
          input.content,
          emailHtml
        );

        // Create message record
        const message = await createMessage({
          userId: ctx.user.id,
          schoolId: input.schoolId,
          subject: input.subject,
          content: input.content,
          messageType: "email",
          status: results.failed === 0 ? "sent" : "failed",
        });

        // Track recipients in database
        if (message && message.id) {
          const representativeIds = representatives.map(rep => rep.id);
          await createMessageRecipients(message.id, representativeIds, 'sent');
        }

        return {
          success: true,
          sent: results.sent,
          failed: results.failed,
          errors: results.errors,
          totalRecipients: emailAddresses.length,
        };
      }),
  }),

  // Templates router
  templates: router({
    list: protectedProcedure.query(async () => {
      return await getAllTemplates();
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getTemplateById(input.id);
      }),
  }),

  // DEPRECATED: Districts router - kept for backward compatibility
  districts: router({
    list: publicProcedure.query(async () => {
      // Return empty array - transitioning to school-based lookup
      return [];
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return undefined;
      }),
    getRepresentatives: publicProcedure
      .input(z.object({ districtId: z.number() }))
      .query(async ({ input }) => {
        return [];
      }),
  }),
});

export type AppRouter = typeof appRouter;
