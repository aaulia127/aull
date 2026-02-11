require('dotenv').config();
const db = require('./src/config/db');

console.log('🔍 Checking database users...\n');

db.query('SELECT id_user, username, password, nama, role FROM pengguna LIMIT 10', (err, results) => {
    if (err) {
        console.log('❌ ERROR:', err.message);
        process.exit(1);
    }
    
    console.log('📊 All Users in Database:');
    console.log(JSON.stringify(results, null, 2));
    
    console.log('\n🔐 Checking petugas + peminjam specifically:');
    
    results.forEach(user => {
        if (user.username === 'petugas' || user.username === 'peminjam' || user.username === 'admin') {
            console.log(`\n✓ Username: ${user.username}`);
            console.log(`  Password: ${user.password}`);
            console.log(`  Nama: ${user.nama}`);
            console.log(`  Role: ${user.role}`);
            console.log(`  Role Type: ${typeof user.role}`);
        }
    });
    
    process.exit(0);
});
