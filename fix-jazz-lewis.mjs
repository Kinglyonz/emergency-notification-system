import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function fixJazzLewis() {
  console.log('🔧 Fixing Jazz M. Lewis entries...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Show current state
    console.log('Before fix:');
    const [before] = await connection.execute(`
      SELECT r.id, r.name, ld.district_number
      FROM representatives r
      LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
      WHERE r.name LIKE '%Jazz%Lewis%'
    `);
    before.forEach(r => console.log(`   ID ${r.id}: District ${r.district_number || 'N/A'}`));

    // Delete the incorrect entries (ID 45 - no district, ID 30003 - District 23)
    console.log('\nDeleting incorrect entries (ID 45 and 30003)...');
    await connection.execute(`DELETE FROM representatives WHERE id IN (45, 30003)`);
    
    console.log('✅ Deleted incorrect entries\n');

    // Verify only District 24 entry remains
    console.log('After fix:');
    const [after] = await connection.execute(`
      SELECT r.id, r.name, ld.district_number, r.email, r.phone
      FROM representatives r
      LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
      WHERE r.name LIKE '%Jazz%Lewis%'
    `);
    
    if (after.length === 1 && after[0].district_number === '24') {
      console.log(`   ✅ ID ${after[0].id}: District ${after[0].district_number}`);
      console.log(`      Email: ${after[0].email}`);
      console.log(`      Phone: ${after[0].phone}`);
      console.log('\n✅ Jazz M. Lewis now correctly assigned to District 24 only!');
    } else {
      console.log('   ⚠️  Unexpected result after fix');
      after.forEach(r => console.log(`   ID ${r.id}: District ${r.district_number || 'N/A'}`));
    }

    // Check if there are other duplicates we should fix
    console.log('\n\nChecking for other potential duplicates...');
    const [duplicates] = await connection.execute(`
      SELECT name, COUNT(*) as count, GROUP_CONCAT(id) as ids
      FROM representatives
      GROUP BY name
      HAVING count > 1
    `);
    
    if (duplicates.length > 0) {
      console.log(`\n⚠️  Found ${duplicates.length} other names with duplicates:`);
      duplicates.forEach(d => {
        console.log(`   - ${d.name} (${d.count} times, IDs: ${d.ids})`);
      });
    } else {
      console.log('   ✅ No other duplicate names found!');
    }

  } catch (error) {
    console.error('❌ Fix failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

fixJazzLewis().catch(console.error);
