import { drizzle } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import mysql from 'mysql2/promise';
import * as schema from './drizzle/schema.js';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { schema, mode: 'default' });

// Municipality data
const municipalities = [
  { name: 'Berwyn Heights', type: 'town', phone: '301-474-5000', website: 'https://www.berwynheightsmd.gov' },
  { name: 'Bladensburg', type: 'town', phone: '301-927-2525', website: 'https://www.bladensburgmd.gov' },
  { name: 'Bowie', type: 'city', phone: '301-809-3029', website: 'https://www.cityofbowie.org' },
  { name: 'Brentwood', type: 'town', phone: '301-927-3136', website: 'https://www.brentwoodmd.gov' },
  { name: 'Capitol Heights', type: 'town', phone: '301-336-0029', website: 'https://www.capitolheightsmd.gov' },
  { name: 'Cheverly', type: 'town', phone: '301-773-8360', website: 'https://www.cheverly-md.gov' },
  { name: 'College Park', type: 'city', phone: '301-474-8000', website: 'https://www.collegeparkmd.gov' },
  { name: 'Colmar Manor', type: 'town', phone: '301-277-4920', website: 'https://www.colmarmanor.org' },
  { name: 'Cottage City', type: 'town', phone: '301-864-1125', website: 'https://www.cottagecitymd.gov' },
  { name: 'District Heights', type: 'city', phone: '301-336-4600', website: 'https://www.districtheights.org' },
  { name: 'Eagle Harbor', type: 'town', phone: '301-292-1812', website: null },
  { name: 'Edmonston', type: 'town', phone: '301-699-8806', website: 'https://www.edmonstonmd.gov' },
  { name: 'Fairmount Heights', type: 'town', phone: '301-736-2340', website: 'https://www.fairmountheightsmd.gov' },
  { name: 'Forest Heights', type: 'town', phone: '301-736-5161', website: 'https://www.forestheightsmd.gov' },
  { name: 'Glenarden', type: 'city', phone: '301-773-2240', website: 'https://www.glenarden.org' },
  { name: 'Greenbelt', type: 'city', phone: '301-474-8000', website: 'https://www.greenbeltmd.gov' },
  { name: 'Hyattsville', type: 'city', phone: '301-985-5000', website: 'https://www.hyattsville.org' },
  { name: 'Landover Hills', type: 'town', phone: '301-773-2666', website: 'https://www.landoverhills.org' },
  { name: 'Laurel', type: 'city', phone: '301-725-5300', website: 'https://www.cityoflaurel.org' },
  { name: 'Morningside', type: 'town', phone: '301-736-2300', website: 'https://www.morningsidemd.gov' },
  { name: 'Mount Rainier', type: 'city', phone: '301-985-6585', website: 'https://www.mountrainiermd.org' },
  { name: 'New Carrollton', type: 'city', phone: '301-459-6100', website: 'https://www.newcarrolltonmd.gov' },
  { name: 'North Brentwood', type: 'town', phone: '301-864-8666', website: 'https://www.northbrentwoodmd.org' },
  { name: 'Riverdale Park', type: 'town', phone: '301-927-6381', website: 'https://www.riverdaleparkmd.gov' },
  { name: 'Seat Pleasant', type: 'city', phone: '301-336-2600', website: 'https://www.seatpleasantmd.gov' },
  { name: 'University Park', type: 'town', phone: '301-927-4262', website: 'https://www.upmd.org' },
  { name: 'Upper Marlboro', type: 'town', phone: '301-627-6905', website: 'https://www.uppermarlboromd.gov' }
];

// Detailed representative data for major cities
const representatives = {
  'Bowie': [
    { name: 'Tim Adams', email: 'tadams@cityofbowie.org', phone: '301-809-3029', type: 'mayor' },
    { name: 'Dufour Woolfley', email: 'dwoolfley@cityofbowie.org', phone: '301-809-3029', type: 'city_council' },
    { name: 'Dennis Brady', email: 'dbrady@cityofbowie.org', phone: '301-809-3029', type: 'city_council' },
    { name: 'Wanda Rogers', email: 'wrogers@cityofbowie.org', phone: '301-809-3029', type: 'city_council' },
    { name: 'Michael Estève', email: 'mesteve@cityofbowie.org', phone: '301-809-3029', type: 'city_council' },
    { name: 'Clinton Truesdale, Sr.', email: 'ctruesdale@cityofbowie.org', phone: '301-809-3029', type: 'city_council' },
    { name: 'Roxy Ndebumadu', email: 'rndebumadu@cityofbowie.org', phone: '301-809-3029', type: 'city_council' }
  ],
  'College Park': [
    { name: 'S.M. Fazlul Kabir', email: 'fkabir@collegeparkmd.gov', phone: '202-961-9599', type: 'mayor' },
    { name: 'Jacob T. Hernandez', email: 'jhernandez@collegeparkmd.gov', phone: '202-868-1687', type: 'city_council' },
    { name: 'Alan Y. Hew', email: 'ahew@collegeparkmd.gov', phone: '240-478-9752', type: 'city_council' },
    { name: 'Llatetra Brown Esters', email: 'lbesters@collegeparkmd.gov', phone: '240-636-3584', type: 'city_council' },
    { name: 'Susan L. Whitney', email: 'swhitney@collegeparkmd.gov', phone: '202-603-3634', type: 'city_council' },
    { name: 'John Rigg', email: 'jrigg@collegeparkmd.gov', phone: '240-972-4236', type: 'city_council' },
    { name: 'Ray Ranker', email: 'rranker@collegeparkmd.gov', phone: '202-815-8277', type: 'city_council' },
    { name: 'Denise C. Mitchell', email: 'dmitchell@collegeparkmd.gov', phone: '301-852-8126', type: 'city_council' },
    { name: 'Maria E. Mackie', email: 'mmackie@collegeparkmd.gov', phone: '202-993-0395', type: 'city_council' }
  ],
  'Greenbelt': [
    { name: 'Emmett Jordan', email: 'ejordan@greenbeltmd.gov', phone: '301-474-8000', type: 'mayor' },
    { name: 'Kristen L. K. Weaver', email: 'kweaver@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' },
    { name: 'Jenni Pompi', email: 'jpompi@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' },
    { name: 'Danielle McKinney', email: 'dmckinney@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' },
    { name: 'Frankie Santos Fritz', email: 'ffritz@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' },
    { name: 'Amy Knesel', email: 'aknesel@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' },
    { name: 'Silke Pope', email: 'spope@greenbeltmd.gov', phone: '301-474-8000', type: 'city_council' }
  ],
  'Hyattsville': [
    { name: 'Robert S. Croslin', email: 'mayor@hyattsville.org', phone: '240-460-1827', type: 'mayor' },
    { name: 'Joseph Solomon', email: 'ward5@hyattsville.org', phone: '240-487-9179', type: 'city_council' },
    { name: 'Joanne Waszczak', email: 'ward1@hyattsville.org', phone: '301-985-5000', type: 'city_council' },
    { name: 'Greg Barnes', email: 'ward1@hyattsville.org', phone: '301-500-0153', type: 'city_council' },
    { name: 'Danny Schaible', email: 'ward2@hyattsville.org', phone: '301-985-5000', type: 'city_council' },
    { name: 'Emily Strab', email: 'ward2@hyattsville.org', phone: '301-985-5000', type: 'city_council' },
    { name: 'Kareem Redmond', email: 'ward3@hyattsville.org', phone: '301-985-5000', type: 'city_council' },
    { name: 'Gopi Dhokai', email: 'ward3@hyattsville.org', phone: '301-323-8285', type: 'city_council' },
    { name: 'Edouard Haba', email: 'ward4@hyattsville.org', phone: '202-560-4157', type: 'city_council' },
    { name: 'Michelle Lee', email: 'ward4@hyattsville.org', phone: '301-985-5000', type: 'city_council' },
    { name: 'Kelson Nisbett', email: 'ward5@hyattsville.org', phone: '301-778-8354', type: 'city_council' }
  ],
  'Laurel': [
    { name: 'Keith R. Sydnor', email: 'mayor@laurel.md.us', phone: '301-725-5300', type: 'mayor' },
    { name: 'Brencis Smith', email: 'bsmith@laurel.md.us', phone: '301-725-5300', type: 'city_council' },
    { name: 'Kyla Clark', email: 'kclark@laurel.md.us', phone: '301-725-5300', type: 'city_council' },
    { name: 'James Kole', email: 'jkole@laurel.md.us', phone: '301-725-5300', type: 'city_council' },
    { name: 'Adrian G. Simmons', email: 'asimmons@laurel.md.us', phone: '301-725-5300', type: 'city_council' },
    { name: 'Jeffrey Mills', email: 'jmills@laurel.md.us', phone: '301-725-5300', type: 'city_council' }
  ]
};

console.log('Starting municipality seed...');

try {
  // Insert municipalities
  console.log('Inserting municipalities...');
  for (const muni of municipalities) {
    // Check if municipality already exists
    const [existing] = await db.select().from(schema.municipalities).where(
      eq(schema.municipalities.name, muni.name)
    ).limit(1);
    
    let muniRecord;
    if (existing) {
      console.log(`⚠ Municipality already exists: ${muni.name}`);
      muniRecord = existing;
    } else {
      await db.insert(schema.municipalities).values({
        name: muni.name,
        type: muni.type,
        phone: muni.phone,
        website: muni.website
      });
      console.log(`✓ Added municipality: ${muni.name}`);
      
      // Get municipality ID
      [muniRecord] = await db.select().from(schema.municipalities).where(
        eq(schema.municipalities.name, muni.name)
      ).limit(1);
    }
    
    // Add detailed representatives for major cities
    if (representatives[muni.name]) {
      console.log(`  Adding ${representatives[muni.name].length} representatives for ${muni.name}...`);
      for (const rep of representatives[muni.name]) {
        // Check if representative already exists
        const [existingRep] = await db.select().from(schema.representatives).where(
          eq(schema.representatives.email, rep.email)
        ).limit(1);
        
        if (!existingRep) {
          await db.insert(schema.representatives).values({
            name: rep.name,
            email: rep.email,
            phone: rep.phone,
            type: rep.type,
            municipalityId: muniRecord.id
          });
          console.log(`  ✓ Added ${rep.type}: ${rep.name}`);
        } else {
          console.log(`  ⚠ Representative already exists: ${rep.name}`);
        }
      }
    } else {
      // Check if general contact already exists
      const generalEmail = `info@${muni.name.toLowerCase().replace(/\s+/g, '')}md.gov`;
      const [existingContact] = await db.select().from(schema.representatives).where(
        eq(schema.representatives.email, generalEmail)
      ).limit(1);
      
      if (!existingContact) {
        // Add general city hall contact for smaller municipalities
        await db.insert(schema.representatives).values({
          name: `${muni.name} City Hall`,
          email: generalEmail,
          phone: muni.phone,
          type: 'city_council',
          municipalityId: muniRecord.id
        });
        console.log(`  ✓ Added general contact for ${muni.name}`);
      } else {
        console.log(`  ⚠ General contact already exists for ${muni.name}`);
      }
    }
  }
  
  console.log('\n✅ Municipality seed completed successfully!');
  console.log(`Total municipalities added: ${municipalities.length}`);
  console.log(`Total representatives added: ${Object.values(representatives).flat().length + (municipalities.length - Object.keys(representatives).length)}`);
  
} catch (error) {
  console.error('❌ Error seeding municipalities:', error);
  throw error;
} finally {
  await connection.end();
}
