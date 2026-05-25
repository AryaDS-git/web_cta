import mysql from 'mysql2/promise';

// Load environment variables if dotenv is used, fallback to defaults
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_record_system',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verify connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database connected successfully!');
    connection.release();
  } catch (error) {
    console.error('Database connection failed. Please ensure MySQL is running and credentials in server/db.js are correct.');
    console.error('Error Details:', error.message);
  }
})();

export default pool;
