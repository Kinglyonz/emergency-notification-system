import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { Context } from "./_core/context";

// Mock context for testing
const createMockContext = (): Context => ({
  req: {} as any,
  res: {} as any,
  user: undefined,
});

describe("Schools API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    caller = appRouter.createCaller(createMockContext());
  });

  it("should list all schools", async () => {
    const schools = await caller.schools.list();
    
    expect(schools).toBeDefined();
    expect(Array.isArray(schools)).toBe(true);
    
    // We seeded 40 schools
    expect(schools.length).toBeGreaterThan(0);
    
    // Check structure of first school
    if (schools.length > 0) {
      const school = schools[0];
      expect(school).toHaveProperty("id");
      expect(school).toHaveProperty("name");
      expect(school).toHaveProperty("schoolType");
    }
  });

  it("should get a specific school by ID", async () => {
    // First get all schools to get a valid ID
    const schools = await caller.schools.list();
    expect(schools.length).toBeGreaterThan(0);
    
    const firstSchool = schools[0];
    const school = await caller.schools.getById({ id: firstSchool.id });
    
    expect(school).toBeDefined();
    expect(school?.id).toBe(firstSchool.id);
    expect(school?.name).toBe(firstSchool.name);
  });

  it("should return undefined for non-existent school", async () => {
    const school = await caller.schools.getById({ id: 999999 });
    expect(school).toBeUndefined();
  });

  it("should get representatives for a school", async () => {
    // Get a school first
    const schools = await caller.schools.list();
    expect(schools.length).toBeGreaterThan(0);
    
    const firstSchool = schools[0];
    
    // Get representatives for this school
    // Note: This will return empty array since we haven't linked schools to districts yet
    const representatives = await caller.schools.getRepresentatives({ 
      schoolId: firstSchool.id 
    });
    
    expect(representatives).toBeDefined();
    expect(Array.isArray(representatives)).toBe(true);
    
    // For now, this should be empty since schools don't have legislative_district_id or municipality_id set
    // Once we implement the dynamic lookup, this will return actual representatives
  });
});

describe("Legislative Districts API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    caller = appRouter.createCaller(createMockContext());
  });

  it("should list all legislative districts", async () => {
    const districts = await caller.legislativeDistricts.list();
    
    expect(districts).toBeDefined();
    expect(Array.isArray(districts)).toBe(true);
    
    // We seeded 12 districts (21, 22, 23, 24, 25, 26, 27, 27A, 27B, 47, 47A, 47B) + 1 TEST district for demo
    expect(districts.length).toBeGreaterThanOrEqual(12);
    
    // Check structure
    if (districts.length > 0) {
      const district = districts[0];
      expect(district).toHaveProperty("id");
      expect(district).toHaveProperty("districtNumber");
      expect(district).toHaveProperty("districtName");
    }
  });
});

describe("Municipalities API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    caller = appRouter.createCaller(createMockContext());
  });

  it("should list all municipalities", async () => {
    const municipalities = await caller.municipalities.list();
    
    expect(municipalities).toBeDefined();
    expect(Array.isArray(municipalities)).toBe(true);
    
    // We seeded 27 municipalities
    expect(municipalities.length).toBe(27);
    
    // Check structure
    if (municipalities.length > 0) {
      const municipality = municipalities[0];
      expect(municipality).toHaveProperty("id");
      expect(municipality).toHaveProperty("name");
      expect(municipality).toHaveProperty("municipalityType");
    }
  });

  it("should include Bowie in the municipalities list", async () => {
    const municipalities = await caller.municipalities.list();
    
    const bowie = municipalities.find(m => m.name === "Bowie");
    expect(bowie).toBeDefined();
    expect(bowie?.name).toBe("Bowie");
  });
});
