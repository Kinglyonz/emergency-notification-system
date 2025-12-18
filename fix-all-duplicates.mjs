import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function fixAllDuplicates() {
  console.log('🔧 Fixing all duplicate representatives...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // Find all duplicates by name
    const [duplicates] = await connection.execute(`
      SELECT name, COUNT(*) as count
      FROM representatives
      GROUP BY name
      HAVING count > 1
    `);
    
    console.log(`Found ${duplicates.length} names with duplicates\n`);

    for (const dup of duplicates) {
      console.log(`\n--- ${dup.name} (${dup.count} entries) ---`);
      
      // Get all entries for this name
      const [entries] = await connection.execute(`
        SELECT r.id, r.name, r.email, r.phone, r.type,
               ld.district_number, m.name as municipality
        FROM representatives r
        LEFT JOIN legislative_districts ld ON r.legislative_district_id = ld.id
        LEFT JOIN municipalities m ON r.municipality_id = m.id
        WHERE r.name = ?
        ORDER BY r.id
      `, [dup.name]);
      
      entries.forEach(e => {
        const location = e.district_number ? `District ${e.district_number}` : (e.municipality || 'No assignment');
        console.log(`   ID ${e.id}: ${location}`);
        console.log(`      Email: ${e.email}, Phone: ${e.phone}`);
      });
      
      // Keep the entry with the lowest ID, delete the rest
      const keepId = entries[0].id;
      const deleteIds = entries.slice(1).map(e => e.id);
      
      if (deleteIds.length > 0) {
        console.log(`   Action: Keep ID ${keepId}, delete IDs: ${deleteIds.join(', ')}`);
        await connection.execute(
          `DELETE FROM representatives WHERE id IN (${deleteIds.join(',')})`
        );
        console.log(`   ✅ Deleted ${deleteIds.length} duplicate(s)`);
      }
    }

    // Final verification
    console.log('\n\n=== Final Verification ===');
    const [remaining] = await connection.execute(`
      SELECT name, COUNT(*) as count
      FROM representatives
      GROUP BY name
      HAVING count > 1
    `);
    
    if (remaining.length === 0) {
      console.log('✅ No duplicates remaining!');
    } else {
      console.log(`⚠️  Still have ${remaining.length} duplicates:`);
      remaining.forEach(r => console.log(`   - ${r.name} (${r.count} times)`));
    }

    // Show final count
    const [totalCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    console.log(`\nTotal representatives: ${totalCount[0].count}`);

  } catch (error) {
    console.error('❌ Fix failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

fixAllDuplicates().catch(console.error);
