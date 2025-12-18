import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function finalCleanup() {
  console.log('🔧 Final data cleanup...\n');

  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    // 1. Fix Marvin E. Holmes duplicate
    console.log('1. Fixing Marvin E. Holmes duplicate');
    console.log('-'.repeat(60));
    
    const [marvinRecords] = await connection.execute(`
      SELECT id, name FROM representatives WHERE name LIKE '%Marvin%Holmes%'
    `);
    
    console.log(`Found ${marvinRecords.length} Marvin Holmes records:`);
    marvinRecords.forEach(r => console.log(`   ID ${r.id}: ${r.name}`));
    
    if (marvinRecords.length > 1) {
      // Keep "Marvin E. Holmes, Jr." (with comma), delete "Marvin E. Holmes Jr." (without comma)
      const toDelete = marvinRecords.find(r => !r.name.includes(','));
      if (toDelete) {
        console.log(`\nDeleting ID ${toDelete.id}: ${toDelete.name}`);
        await connection.execute('DELETE FROM representatives WHERE id = ?', [toDelete.id]);
        console.log('✅ Deleted duplicate');
      }
    }

    // 2. Remove orphaned School Board and County Council members
    console.log('\n2. Removing orphaned School Board and County Council members');
    console.log('-'.repeat(60));
    
    const [orphaned] = await connection.execute(`
      SELECT id, name, type
      FROM representatives
      WHERE legislative_district_id IS NULL AND municipality_id IS NULL
    `);
    
    console.log(`Found ${orphaned.length} orphaned records:`);
    orphaned.forEach(r => console.log(`   ID ${r.id}: ${r.name} (${r.type})`));
    
    if (orphaned.length > 0) {
      const ids = orphaned.map(r => r.id).join(',');
      console.log(`\nDeleting ${orphaned.length} orphaned records...`);
      await connection.execute(`DELETE FROM representatives WHERE id IN (${ids})`);
      console.log(`✅ Deleted ${orphaned.length} orphaned records`);
    }

    // 3. Final verification
    console.log('\n3. Final Verification');
    console.log('-'.repeat(60));
    
    const [finalCount] = await connection.execute('SELECT COUNT(*) as count FROM representatives');
    console.log(`Total representatives: ${finalCount[0].count}`);
    
    const [finalOrphaned] = await connection.execute(`
      SELECT COUNT(*) as count FROM representatives
      WHERE legislative_district_id IS NULL AND municipality_id IS NULL
    `);
    console.log(`Orphaned representatives: ${finalOrphaned[0].count}`);
    
    const [finalDuplicates] = await connection.execute(`
      SELECT COUNT(*) as count FROM (
        SELECT name FROM representatives GROUP BY name HAVING COUNT(*) > 1
      ) as dups
    `);
    console.log(`Duplicate names: ${finalDuplicates[0].count}`);
    
    if (finalOrphaned[0].count === 0 && finalDuplicates[0].count === 0) {
      console.log('\n✅ Data is clean!');
    }

  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

finalCleanup().catch(console.error);
