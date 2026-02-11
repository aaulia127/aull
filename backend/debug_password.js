require('dotenv').config();
const db = require('./src/config/db');

console.log('\n🔍 DEBUG: Checking if login works manually\n');

const username = 'petugas';
const password = 'petugas123';

console.log('1. Querying database for:', username);

db.query('SELECT * FROM pengguna WHERE username = ?', [username], (err, results) => {
    if (err) {
        console.log('❌ DB Error:', err);
        process.exit(1);
    }
    
    console.log('2. Query returned', results.length, 'results');
    
    if (results.length === 0) {
        console.log('❌ NO USER FOUND!');
        process.exit(1);
    }
    
    const user = results[0];
    console.log('\n3. User found:');
    console.log('   username: ' + user.username);
    console.log('   password in DB: ' + user.password);
    console.log('   incoming password: ' + password);
    console.log('   passed password: ' + password);
    
    console.log('\n4. Comparing...');
    const directMatch = (password === user.password);
    console.log('   Direct compare: ' + directMatch);
    
    if (directMatch) {
        console.log('\n✅ PASSWORD MATCHES!');
    } else {
        console.log('\n❌ PASSWORD DOES NOT MATCH!');
        console.log('   DB password length:', user.password.length);
        console.log('   input password length:', password.length);
        console.log('   DB password bytes:', Buffer.from(user.password).toString('hex'));
        console.log('   input bytes:', Buffer.from(password).toString('hex'));
    }
    
    process.exit(0);
});
