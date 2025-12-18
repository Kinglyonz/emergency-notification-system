import { describe, it, expect } from 'vitest';
import * as db from './db';

describe('Municipality Representatives Integration', () => {
  it('should return both state and municipal representatives for schools in incorporated cities', async () => {
    // Benjamin Tasker Middle is in Bowie (incorporated city)
    const schools = await db.getAllSchools();
    const benjaminTasker = schools.find(s => s.name === 'Benjamin Tasker Middle');
    
    expect(benjaminTasker).toBeDefined();
    expect(benjaminTasker?.city).toBe('Bowie');
    
    if (!benjaminTasker) return;
    
    // Get representatives for this school
    const reps = await db.getRepresentativesBySchool(benjaminTasker.id);
    
    // Should have both state and municipal representatives
    expect(reps.length).toBeGreaterThan(0);
    
    // Check for municipal representatives (city_council type)
    const municipalReps = reps.filter(r => r.type === 'city_council');
    expect(municipalReps.length).toBeGreaterThan(0);
    
    // Check for state representatives (state_delegate or state_senator type)
    const stateReps = reps.filter(r => r.type === 'state_delegate' || r.type === 'state_senator');
    expect(stateReps.length).toBeGreaterThan(0);
    
    // Verify Bowie city council members are included
    const bowieReps = municipalReps.filter(r => 
      r.email?.includes('cityofbowie.org') || r.name?.includes('Bowie')
    );
    expect(bowieReps.length).toBeGreaterThan(0);
  });
  
  it('should return only state representatives for schools in unincorporated areas', async () => {
    // Oxon Hill High is in unincorporated Oxon Hill
    const schools = await db.getAllSchools();
    const oxonHill = schools.find(s => s.name === 'Oxon Hill High');
    
    expect(oxonHill).toBeDefined();
    expect(oxonHill?.city).toBe('Oxon Hill');
    
    if (!oxonHill) return;
    
    // Get representatives for this school
    const reps = await db.getRepresentativesBySchool(oxonHill.id);
    
    // Should have representatives
    expect(reps.length).toBeGreaterThan(0);
    
    // Should NOT have municipal representatives (unincorporated area)
    const municipalReps = reps.filter(r => r.type === 'city_council');
    expect(municipalReps.length).toBe(0);
    
    // Should have state representatives only
    const stateReps = reps.filter(r => r.type === 'state_delegate' || r.type === 'state_senator');
    expect(stateReps.length).toBeGreaterThan(0);
  });
  
  it('should return correct municipal representatives for different cities', async () => {
    // Test College Park
    const schools = await db.getAllSchools();
    const collegeParkSchool = schools.find(s => s.city === 'College Park');
    
    if (collegeParkSchool) {
      const reps = await db.getRepresentativesBySchool(collegeParkSchool.id);
      const municipalReps = reps.filter(r => r.type === 'city_council');
      
      // Should have College Park city council members
      const cpReps = municipalReps.filter(r => 
        r.email?.includes('collegeparkmd.gov')
      );
      expect(cpReps.length).toBeGreaterThan(0);
    }
    
    // Test Greenbelt
    const greenbeltSchool = schools.find(s => s.city === 'Greenbelt');
    
    if (greenbeltSchool) {
      const reps = await db.getRepresentativesBySchool(greenbeltSchool.id);
      const municipalReps = reps.filter(r => r.type === 'city_council');
      
      // Should have Greenbelt city council members
      const gbReps = municipalReps.filter(r => 
        r.email?.includes('greenbeltmd.gov')
      );
      expect(gbReps.length).toBeGreaterThan(0);
    }
  });
  
  it('should have all 27 municipalities in the database', async () => {
    const municipalities = await db.getAllMunicipalities();
    expect(municipalities.length).toBe(27);
    
    // Check for major municipalities
    const municipalityNames = municipalities.map(m => m.name);
    expect(municipalityNames).toContain('Bowie');
    expect(municipalityNames).toContain('College Park');
    expect(municipalityNames).toContain('Greenbelt');
    expect(municipalityNames).toContain('Hyattsville');
    expect(municipalityNames).toContain('Laurel');
  });
});
