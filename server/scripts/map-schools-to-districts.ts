import { getDb } from '../db.js';
import { schools, legislativeDistricts, municipalities } from '../../drizzle/schema.js';
import { eq } from 'drizzle-orm';

// City to Legislative District mapping (based on Maryland legislative district boundaries)
const cityToDistrict: Record<string, number> = {
  // District 21
  'Laurel': 21,
  'Beltsville': 21,
  'College Park': 21,
  'Greenbelt': 21,
  'Berwyn Heights': 21,
  'Riverdale Park': 21,
  'Riverdale': 21, // Same as Riverdale Park
  'Hyattsville': 21,
  'Mount Rainier': 21,
  'Bladensburg': 21,
  'Cheverly': 21,
  
  // District 22
  'Adelphi': 22,
  'Langley Park': 22,
  'Takoma Park': 22,
  'Chillum': 22,
  'Lewisdale': 22,
  
  // District 23
  'Bowie': 23,
  'Mitchellville': 23,
  'Woodmore': 23,
  'Kettering': 23,
  'Largo': 23,
  'Upper Marlboro': 23,
  'Springdale': 23,
  'Landover': 23,
  'Glenarden': 23,
  'Seat Pleasant': 23,
  'Capitol Heights': 23,
  'District Heights': 23,
  'Forestville': 23,
  'Landover Hills': 23,
  
  // District 24
  'Fort Washington': 24,
  'Friendly': 24,
  'Oxon Hill': 24,
  'Temple Hills': 24,
  'Marlow Heights': 24,
  'Hillcrest Heights': 24,
  'Suitland': 24,
  'Silver Hill': 24,
  'Morningside': 24,
  
  // District 25
  'Glenn Dale': 25,
  'Lanham': 25,
  'Seabrook': 25,
  'New Carrollton': 25,
  'AAFB': 25, // Andrews Air Force Base
  
  // District 26
  'Accokeek': 26,
  'Brandywine': 26,
  'Clinton': 26,
  'Rosaryville': 26,
  'Aquasco': 26,
  'Baden': 26,
  'Cheltenham': 26,
  'Croom': 26,
  'Dunkirk': 26,
  'Huntingtown': 26,
  'Lothian': 26,
  'Owings': 26,
  'Prince Frederick': 26,
  
  // District 27
  'Colmar Manor': 27,
  'Cottage City': 27,
  'Edmonston': 27,
  'Fairmount Heights': 27,
  
  // Special cases
  'Tecumseh Street': 21, // Hyattsville area
};

// City to Municipality mapping (only incorporated cities/towns)
const cityToMunicipality: Record<string, string> = {
  'Bowie': 'Bowie',
  'College Park': 'College Park',
  'Greenbelt': 'Greenbelt',
  'Hyattsville': 'Hyattsville',
  'Laurel': 'Laurel',
  'Bladensburg': 'Bladensburg',
  'Berwyn Heights': 'Berwyn Heights',
  'Cheverly': 'Cheverly',
  'Cottage City': 'Cottage City',
  'District Heights': 'District Heights',
  'Eagle Harbor': 'Eagle Harbor',
  'Edmonston': 'Edmonston',
  'Fairmount Heights': 'Fairmount Heights',
  'Forest Heights': 'Forest Heights',
  'Glenarden': 'Glenarden',
  'Landover Hills': 'Landover Hills',
  'Mount Rainier': 'Mount Rainier',
  'New Carrollton': 'New Carrollton',
  'Riverdale Park': 'Riverdale Park',
  'Seat Pleasant': 'Seat Pleasant',
  'Capitol Heights': 'Capitol Heights',
  'Colmar Manor': 'Colmar Manor',
};

async function mapSchoolsToDistricts() {
  console.log('Starting school mapping to districts and municipalities...');
  
  const db = await getDb();
  if (!db) {
    throw new Error('Database connection failed');
  }
  
  // Get all schools
  const allSchools = await db.select().from(schools);
  console.log(`Found ${allSchools.length} schools to map`);
  
  // Get all legislative districts
  const allDistricts = await db.select().from(legislativeDistricts);
  const districtMap = new Map(allDistricts.map((d: any) => [d.districtNumber, d.id]));
  
  // Get all municipalities
  const allMunicipalities = await db.select().from(municipalities);
  const municipalityMap = new Map(allMunicipalities.map((m: any) => [m.name, m.id]));
  
  let mapped = 0;
  let unmapped = 0;
  const unmappedCities = new Set<string>();
  
  for (const school of allSchools) {
    const city = school.city?.trim();
    
    if (!city) {
      console.log(`⚠️  School "${school.name}" has no city`);
      unmapped++;
      continue;
    }
    
    // Find legislative district
    const districtNumber = cityToDistrict[city];
    
    // Debug: show first few lookups
    if (mapped < 3) {
      console.log(`DEBUG: city="${city}", districtNumber=${districtNumber}, districtMap size=${districtMap.size}`);
      if (districtNumber) {
        console.log(`DEBUG: Looking for district ${districtNumber} in map`);
        console.log(`DEBUG: Available districts:`, Array.from(districtMap.keys()));
      }
    }
    
    const districtId = districtNumber ? districtMap.get(String(districtNumber)) : null;
    
    // Find municipality (if incorporated city)
    const municipalityName = cityToMunicipality[city];
    const municipalityId = municipalityName ? municipalityMap.get(municipalityName) : null;
    
    if (!districtId) {
      unmappedCities.add(city);
      unmapped++;
      console.log(`⚠️  No district mapping for city: "${city}" (school: ${school.name})`);
      continue;
    }
    
    // Update school with district and municipality
    await db.update(schools)
      .set({
        legislativeDistrictId: districtId,
        municipalityId: municipalityId || null,
      })
      .where(eq(schools.id, school.id));
    
    mapped++;
    
    if (municipalityId) {
      console.log(`✅ ${school.name} → District ${districtNumber} + ${municipalityName}`);
    } else {
      console.log(`✅ ${school.name} → District ${districtNumber} (unincorporated)`);
    }
  }
  
  console.log('\n=== Mapping Summary ===');
  console.log(`Total schools: ${allSchools.length}`);
  console.log(`Successfully mapped: ${mapped}`);
  console.log(`Unmapped: ${unmapped}`);
  
  if (unmappedCities.size > 0) {
    console.log('\n=== Unmapped Cities ===');
    console.log(Array.from(unmappedCities).sort().join(', '));
  }
  
  console.log('\n✅ School mapping complete!');
}

mapSchoolsToDistricts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error mapping schools:', error);
    process.exit(1);
  });
