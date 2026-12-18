const pool = require('./config/db');

async function setupAdmin() {
    const email = process.argv[2]?.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.error('Usage: node setup-admin.js <registered-email>');
        process.exitCode = 1;
        return;
    }

    try {
        const [users] = await pool.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            console.error(`No account found for ${email}. Register and verify it first.`);
            process.exitCode = 1;
            return;
        }

        await pool.query('UPDATE users SET role = ? WHERE id = ?', ['admin', users[0].id]);
        console.log(`Admin access granted to ${email}. Sign in with that account's existing password.`);
    } catch (error) {
        console.error('Admin setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

setupAdmin();