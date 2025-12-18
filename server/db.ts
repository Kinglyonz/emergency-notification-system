import { eq, desc, and, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  schools,
  legislativeDistricts,
  municipalities,
  representatives, 
  messages, 
  InsertMessage,
  messageRecipients,
  messageTemplates,
  schoolDistricts // Keep for backward compatibility during transition
} from "../drizzle/schema";
import { ENV } from './_core/env';

// Re-export types for convenience
export type { 
  School,
  LegislativeDistrict,
  Municipality,
  Representative, 
  Message, 
  InsertMessage,
  MessageRecipient
} from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all schools
 */
export async function getAllSchools() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get schools: database not available");
    return [];
  }

  try {
    return await db.select().from(schools).orderBy(schools.name);
  } catch (error) {
    console.error("[Database] Failed to get schools:", error);
    throw error;
  }
}

/**
 * Get a specific school by ID
 */
export async function getSchoolById(schoolId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get school: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(schools)
      .where(eq(schools.id, schoolId))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get school:", error);
    throw error;
  }
}

/**
 * Get representatives for a specific school
 * Returns both state legislative district reps and municipal reps (if applicable)
 */
export async function getRepresentativesBySchool(schoolId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get representatives: database not available");
    return [];
  }

  try {
    // Get the school to find its legislative district and municipality
    const school = await getSchoolById(schoolId);
    if (!school) {
      return [];
    }

    // Build conditions for querying representatives
    const conditions = [];
    
    if (school.legislativeDistrictId) {
      conditions.push(eq(representatives.legislativeDistrictId, school.legislativeDistrictId));
    }
    
    if (school.municipalityId) {
      conditions.push(eq(representatives.municipalityId, school.municipalityId));
    }

    if (conditions.length === 0) {
      return [];
    }

    return await db
      .select()
      .from(representatives)
      .where(or(...conditions))
      .orderBy(representatives.type, representatives.name);
  } catch (error) {
    console.error("[Database] Failed to get representatives:", error);
    throw error;
  }
}

/**
 * Get all legislative districts
 */
export async function getAllLegislativeDistricts() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get legislative districts: database not available");
    return [];
  }

  try {
    return await db.select().from(legislativeDistricts).orderBy(legislativeDistricts.districtNumber);
  } catch (error) {
    console.error("[Database] Failed to get legislative districts:", error);
    throw error;
  }
}

/**
 * Get all municipalities
 */
export async function getAllMunicipalities() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get municipalities: database not available");
    return [];
  }

  try {
    return await db.select().from(municipalities).orderBy(municipalities.name);
  } catch (error) {
    console.error("[Database] Failed to get municipalities:", error);
    throw error;
  }
}

/**
 * Create a new message
 */
export async function createMessage(message: InsertMessage) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create message: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(messages).values(message);
    
    // Drizzle MySQL returns an array with insertId in the first element
    // Access it properly: result[0]?.insertId or result.insertId
    const insertId = (result as any)[0]?.insertId || (result as any).insertId;
    
    if (!insertId) {
      console.error("[Database] No insert ID returned from createMessage", result);
      // Try to query the last inserted message as fallback
      const lastMessage = await db
        .select()
        .from(messages)
        .where(eq(messages.userId, message.userId))
        .orderBy(desc(messages.createdAt))
        .limit(1);
      
      if (lastMessage.length > 0) {
        return lastMessage[0];
      }
      
      return undefined;
    }
    
    // Return the created message with its ID
    return {
      id: insertId,
      ...message
    };
  } catch (error) {
    console.error("[Database] Failed to create message:", error);
    throw error;
  }
}

/**
 * Get messages for a user
 */
export async function getUserMessages(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get messages: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.userId, userId))
      .orderBy(desc(messages.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get messages:", error);
    throw error;
  }
}

/**
 * Get message statistics for a user
 */
export async function getMessageStats(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get message stats: database not available");
    return {
      totalMessages: 0,
      totalRecipients: 0,
      deliveryRate: 0
    };
  }

  try {
    const userMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.userId, userId));

    const totalMessages = userMessages.length;
    
    // Count total recipients from messageRecipients table
    // We need to count how many recipients were sent emails across all user messages
    let totalRecipients = 0;
    let totalSent = 0;
    
    for (const message of userMessages) {
      const recipients = await db
        .select()
        .from(messageRecipients)
        .where(eq(messageRecipients.messageId, message.id));
      
      totalRecipients += recipients.length;
      totalSent += recipients.filter(r => r.status === 'sent').length;
    }

    // Calculate delivery rate based on sent vs total
    const deliveryRate = totalRecipients > 0 ? Math.round((totalSent / totalRecipients) * 100) : 0;

    return {
      totalMessages,
      totalRecipients,
      deliveryRate
    };
  } catch (error) {
    console.error("[Database] Failed to get message stats:", error);
    return {
      totalMessages: 0,
      totalRecipients: 0,
      deliveryRate: 0
    };
  }
}

/**
 * Create message recipient records for tracking
 */
export async function createMessageRecipients(
  messageId: number,
  representativeIds: number[],
  status: 'sent' | 'failed' = 'sent'
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create message recipients: database not available");
    return [];
  }

  try {
    const recipients = representativeIds.map(repId => ({
      messageId,
      representativeId: repId,
      status,
      sentAt: new Date(),
    }));

    // Insert all recipients at once
    if (recipients.length > 0) {
      await db.insert(messageRecipients).values(recipients);
    }

    return recipients;
  } catch (error) {
    console.error("[Database] Failed to create message recipients:", error);
    throw error;
  }
}

/**
 * Get recipients for a specific message with representative details
 */
export async function getMessageRecipients(messageId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get message recipients: database not available");
    return [];
  }

  try {
    // Get all recipients for this message
    const recipientRecords = await db
      .select()
      .from(messageRecipients)
      .where(eq(messageRecipients.messageId, messageId));

    // Fetch representative details for each recipient
    const recipientsWithDetails = await Promise.all(
      recipientRecords.map(async (recipient) => {
        const rep = await db
          .select()
          .from(representatives)
          .where(eq(representatives.id, recipient.representativeId))
          .limit(1);

        return {
          ...recipient,
          representativeName: rep[0]?.name || 'Unknown',
          representativeType: rep[0]?.type || 'Unknown',
          representativeEmail: rep[0]?.email || null,
        };
      })
    );

    return recipientsWithDetails;
  } catch (error) {
    console.error("[Database] Failed to get message recipients:", error);
    return [];
  }
}

/**
 * Get a specific message by ID
 */
export async function getMessageById(messageId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get message: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get message:", error);
    throw error;
  }
}

// DEPRECATED FUNCTIONS - Keep for backward compatibility during transition
/**
 * @deprecated Use getAllSchools() instead
 */
export async function getAllDistricts() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get districts: database not available");
    return [];
  }

  try {
    return await db.select().from(schoolDistricts).orderBy(schoolDistricts.districtNumber);
  } catch (error) {
    console.error("[Database] Failed to get districts:", error);
    throw error;
  }
}

/**
 * @deprecated Use getRepresentativesBySchool() instead
 */
export async function getRepresentativesByDistrict(districtId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get representatives: database not available");
    return [];
  }

  try {
    // This function is deprecated but kept for backward compatibility
    // It will return empty array since we're transitioning to school-based lookup
    return [];
  } catch (error) {
    console.error("[Database] Failed to get representatives:", error);
    throw error;
  }
}

/**
 * @deprecated Use getSchoolById() instead
 */
export async function getDistrictById(districtId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get district: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(schoolDistricts)
      .where(eq(schoolDistricts.id, districtId))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get district:", error);
    throw error;
  }
}

/**
 * Get all message templates
 */
export async function getAllTemplates() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get templates: database not available");
    return [];
  }

  try {
    const templates = await db.select().from(messageTemplates).orderBy(messageTemplates.category, messageTemplates.name);
    return templates;
  } catch (error) {
    console.error("[Database] Failed to get templates:", error);
    return [];
  }
}

/**
 * Get all messages for export with school names and recipient counts
 */
export async function getMessagesForExport(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get messages for export: database not available");
    return [];
  }

  try {
    const userMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.userId, userId))
      .orderBy(desc(messages.createdAt));

    // Fetch school names and recipient counts for each message
    const messagesWithDetails = await Promise.all(
      userMessages.map(async (message) => {
        const school = await db
          .select()
          .from(schools)
          .where(eq(schools.id, message.schoolId))
          .limit(1);

        const recipients = await db
          .select()
          .from(messageRecipients)
          .where(eq(messageRecipients.messageId, message.id));

        return {
          ...message,
          schoolName: school[0]?.name || 'Unknown School',
          recipientCount: recipients.length,
        };
      })
    );

    return messagesWithDetails;
  } catch (error) {
    console.error("[Database] Failed to get messages for export:", error);
    return [];
  }
}

/**
 * Get a specific template by ID
 */
export async function getTemplateById(templateId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get template: database not available");
    return undefined;
  }

  try {
    const template = await db
      .select()
      .from(messageTemplates)
      .where(eq(messageTemplates.id, templateId))
      .limit(1);
    return template[0];
  } catch (error) {
    console.error("[Database] Failed to get template:", error);
    return undefined;
  }
}
