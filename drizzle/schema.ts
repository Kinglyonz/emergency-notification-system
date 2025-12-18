import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Schools table - stores all PGCPS schools
 */
export const schools = mysqlTable("schools", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  schoolType: mysqlEnum("school_type", ["elementary", "middle", "high", "academy", "charter", "specialty"]).notNull(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  zipCode: varchar("zip_code", { length: 10 }),
  // Will be populated dynamically via lookup
  legislativeDistrictId: int("legislative_district_id"),
  municipalityId: int("municipality_id"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type School = typeof schools.$inferSelect;
export type InsertSchool = typeof schools.$inferInsert;

/**
 * Legislative Districts table - Maryland state legislative districts
 */
export const legislativeDistricts = mysqlTable("legislative_districts", {
  id: int("id").autoincrement().primaryKey(),
  districtNumber: varchar("district_number", { length: 10 }).notNull().unique(), // e.g., "21", "27A", "47B"
  districtName: varchar("district_name", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LegislativeDistrict = typeof legislativeDistricts.$inferSelect;
export type InsertLegislativeDistrict = typeof legislativeDistricts.$inferInsert;

/**
 * Municipalities table - incorporated cities/towns in PG County
 */
export const municipalities = mysqlTable("municipalities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  municipalityType: mysqlEnum("municipality_type", ["city", "town"]).default("city").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Municipality = typeof municipalities.$inferSelect;
export type InsertMunicipality = typeof municipalities.$inferInsert;

/**
 * Representatives table - stores all local and state representatives
 */
export const representatives = mysqlTable("representatives", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  mobilePhone: varchar("mobile_phone", { length: 20 }),
  type: mysqlEnum("type", [
    "school_board",
    "county_council",
    "state_senator",
    "state_delegate",
    "mayor",
    "city_council"
  ]).notNull(),
  // Link to either legislative district or municipality
  legislativeDistrictId: int("legislative_district_id"),
  municipalityId: int("municipality_id"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Representative = typeof representatives.$inferSelect;
export type InsertRepresentative = typeof representatives.$inferInsert;

/**
 * Messages table - stores messages sent to representatives
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  schoolId: int("school_id").notNull(), // Changed from districtId to schoolId
  subject: varchar("subject", { length: 255 }).notNull(),
  content: text("content").notNull(),
  messageType: mysqlEnum("message_type", ["email", "sms"]).notNull(),
  status: mysqlEnum("status", ["draft", "sent", "failed", "pending"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Message Recipients table - tracks delivery status for each recipient
 */
export const messageRecipients = mysqlTable("message_recipients", {
  id: int("id").autoincrement().primaryKey(),
  messageId: int("message_id").notNull(),
  representativeId: int("representative_id").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "bounced"]).default("pending").notNull(),
  errorMessage: text("error_message"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MessageRecipient = typeof messageRecipients.$inferSelect;
export type InsertMessageRecipient = typeof messageRecipients.$inferInsert;

/**
 * Message Templates table - pre-saved message templates for common scenarios
 */
export const messageTemplates = mysqlTable("messageTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: mysqlEnum("category", ["emergency", "safety", "weather", "general"]).default("general").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = typeof messageTemplates.$inferInsert;

/**
 * DEPRECATED: Old school districts table - kept for migration reference
 * Will be removed after data migration is complete
 */
export const schoolDistricts = mysqlTable("school_districts", {
  id: int("id").autoincrement().primaryKey(),
  districtNumber: int("district_number").notNull().unique(),
  districtName: varchar("district_name", { length: 255 }).notNull(),
  boardMemberId: int("board_member_id"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SchoolDistrict = typeof schoolDistricts.$inferSelect;
export type InsertSchoolDistrict = typeof schoolDistricts.$inferInsert;
