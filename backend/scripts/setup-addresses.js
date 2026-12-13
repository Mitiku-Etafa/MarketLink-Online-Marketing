const db = require('../config/db');

const setup = async () => {
    const connection = await db.getConnection();
    try {
        await connection.query(`
            CREATE TABLE IF NOT EXISTS user_addresses (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                label VARCHAR(50) NOT NULL DEFAULT 'Home',
                full_name VARCHAR(150) NOT NULL,
                phone VARCHAR(30) NOT NULL,
                street_address VARCHAR(255) NOT NULL,
                apartment VARCHAR(255) NULL,
                city VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                zip_code VARCHAR(20) NOT NULL,
                country VARCHAR(100) NOT NULL,
                is_default BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_user_addresses_owner (user_id, is_default),
                CONSTRAINT fk_user_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('Saved address table is ready.');
    } finally {
        connection.release();
        await db.end();
    }
};

setup().catch((error) => {
    console.error('Failed to set up saved addresses:', error);
    process.exitCode = 1;
});
